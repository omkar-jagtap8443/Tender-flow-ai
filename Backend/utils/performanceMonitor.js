// backend/src/utils/performanceMonitor.js
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      apiRequests: new Map(),
      dbQueries: new Map(),
      aiRequests: new Map()
    };
  }

  trackAPIRequest(endpoint, duration) {
    if (!this.metrics.apiRequests.has(endpoint)) {
      this.metrics.apiRequests.set(endpoint, []);
    }
    this.metrics.apiRequests.get(endpoint).push({
      duration,
      timestamp: Date.now()
    });
  }

  trackDBQuery(model, operation, duration) {
    const key = `${model}.${operation}`;
    if (!this.metrics.dbQueries.has(key)) {
      this.metrics.dbQueries.set(key, []);
    }
    this.metrics.dbQueries.get(key).push({
      duration,
      timestamp: Date.now()
    });
  }

  trackAIRequest(type, duration, tokens) {
    if (!this.metrics.aiRequests.has(type)) {
      this.metrics.aiRequests.set(type, []);
    }
    this.metrics.aiRequests.get(type).push({
      duration,
      tokens,
      timestamp: Date.now()
    });
  }

  getMetrics() {
    const now = Date.now();
    const oneHourAgo = now - 3600000;

    const calculateStats = (metrics) => {
      const recent = metrics.filter(m => m.timestamp > oneHourAgo);
      if (recent.length === 0) return null;

      const durations = recent.map(m => m.duration);
      return {
        count: recent.length,
        avg: durations.reduce((a, b) => a + b, 0) / recent.length,
        min: Math.min(...durations),
        max: Math.max(...durations),
        p95: this.percentile(durations, 95),
        p99: this.percentile(durations, 99)
      };
    };

    return {
      apiRequests: Object.fromEntries(
        Array.from(this.metrics.apiRequests.entries()).map(
          ([endpoint, metrics]) => [endpoint, calculateStats(metrics)]
        )
      ),
      dbQueries: Object.fromEntries(
        Array.from(this.metrics.dbQueries.entries()).map(
          ([key, metrics]) => [key, calculateStats(metrics)]
        )
      ),
      aiRequests: Object.fromEntries(
        Array.from(this.metrics.aiRequests.entries()).map(
          ([type, metrics]) => [type, calculateStats(metrics)]
        )
      )
    };
  }

  percentile(arr, p) {
    const sorted = arr.sort((a, b) => a - b);
    const index = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[index];
  }
}

module.exports = new PerformanceMonitor();

// backend/src/middleware/performanceTracking.js
const performanceMonitor = require('../utils/performanceMonitor');

const performanceMiddleware = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    performanceMonitor.trackAPIRequest(req.path, duration);

    // Log slow requests
    if (duration > 1000) {
      console.warn(`Slow request: ${req.method} ${req.path} took ${duration}ms`);
    }
  });

  next();
};

module.exports = performanceMiddleware;