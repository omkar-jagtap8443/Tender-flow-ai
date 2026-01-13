const Queue = require('bull');
const aiConfig = require('../config/ai');
const performanceConfig = require('../config/performance');

// Create AI request queue for rate limiting
const aiQueue = new Queue('ai-requests', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  },
  limiter: {
    max: performanceConfig.ai.maxConcurrentRequests,
    duration: 1000
  }
});

class OptimizedAIService {
  constructor() {
    this.requestCache = new Map();
    this.setupQueueProcessor();
  }

  setupQueueProcessor() {
    aiQueue.process(async (job) => {
      return await this.processAIRequest(job.data);
    });
  }

  async callAnthropic(messages, systemPrompt = '', options = {}) {
    // Check cache first
    const cacheKey = this.generateCacheKey(messages, systemPrompt);
    
    if (this.requestCache.has(cacheKey)) {
      const cached = this.requestCache.get(cacheKey);
      if (Date.now() - cached.timestamp < 3600000) { // 1 hour cache
        return cached.response;
      }
    }

    // Add to queue if enabled
    if (options.useQueue) {
      const job = await aiQueue.add({
        messages,
        systemPrompt,
        options
      });
      return await job.finished();
    }

    return await this.processAIRequest({ messages, systemPrompt, options });
  }

  async processAIRequest({ messages, systemPrompt, options }) {
    const startTime = Date.now();
    let attempts = 0;

    while (attempts < performanceConfig.ai.retryAttempts) {
      try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': aiConfig.ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: aiConfig.ANTHROPIC_MODEL,
            max_tokens: options.maxTokens || aiConfig.MAX_TOKENS,
            temperature: options.temperature || aiConfig.TEMPERATURE,
            system: systemPrompt,
            messages
          }),
          signal: AbortSignal.timeout(performanceConfig.ai.timeout)
        });

        if (!response.ok) {
          throw new Error(`AI API error: ${response.statusText}`);
        }

        const data = await response.json();
        const result = data.content[0].text;

        // Cache successful response
        const cacheKey = this.generateCacheKey(messages, systemPrompt);
        this.requestCache.set(cacheKey, {
          response: result,
          timestamp: Date.now()
        });

        // Clean old cache entries
        this.cleanCache();

        const duration = Date.now() - startTime;
        console.log(`AI request completed in ${duration}ms`);

        return result;
      } catch (error) {
        attempts++;
        if (attempts >= performanceConfig.ai.retryAttempts) {
          throw error;
        }
        await this.sleep(performanceConfig.ai.retryDelay * attempts);
      }
    }
  }

  generateCacheKey(messages, systemPrompt) {
    const content = JSON.stringify({ messages, systemPrompt });
    return require('crypto').createHash('md5').update(content).digest('hex');
  }

  cleanCache() {
    const now = Date.now();
    for (const [key, value] of this.requestCache.entries()) {
      if (now - value.timestamp > 3600000) {
        this.requestCache.delete(key);
      }
    }
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new OptimizedAIService();