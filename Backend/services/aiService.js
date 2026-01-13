const OpenAI = require('openai');

// Provider selection: prefer Groq if GROQ_API_KEY is present, else OpenAI
const PROVIDER = process.env.GROQ_API_KEY
  ? 'groq'
  : (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here'
      ? 'openai'
      : null);

// Initialize client for the chosen provider (Groq uses OpenAI-compatible API)
const client = PROVIDER === 'groq'
  ? new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1'
    })
  : PROVIDER === 'openai'
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY || '' })
    : null;

const USE_REAL_AI = !!client;
const MODEL = PROVIDER === 'groq'
  ? (process.env.GROQ_MODEL || 'llama-3.2-70b-versatile')
  : (process.env.OPENAI_MODEL || 'gpt-4o-mini');

class AIService {
  async analyzeQuestion(context, question) {
    if (!USE_REAL_AI) {
      return this._mockAnalyzeQuestion(context, question);
    }

    try {
      const prompt = `You are an expert tender analysis assistant. Analyze the following tender and answer the question.

Tender Context:
Title: ${context.title}
Description: ${context.description}
Industry: ${context.industry}
${context.sectionName ? `\nSection: ${context.sectionName}\nContent: ${context.sectionContent}` : ''}
${context.sections ? `\nSections: ${JSON.stringify(context.sections)}` : ''}

Question: ${question}

Provide a detailed, professional answer based on the tender requirements.`;

      const completion = await client.chat.completions.create({
        model: MODEL,
        messages: [
          { role: 'system', content: 'You are a professional tender analysis expert helping bidders understand tender requirements.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 500
      });

      return {
        source: PROVIDER || 'openai',
        answer: completion.choices[0].message.content,
        confidence: 0.90,
        sources: [context.sectionName || 'Tender Document']
      };
    } catch (error) {
      console.error('AI provider error:', error.message);
      return this._mockAnalyzeQuestion(context, question);
    }
  }

  async generateContent(tenderSection, bidderContext) {
    if (!USE_REAL_AI) {
      return this._mockGenerateContent(tenderSection, bidderContext);
    }

    try {
      const prompt = `You are a professional proposal writer. Generate compelling proposal content for the following tender section.

Tender Section: ${tenderSection.sectionName}
Requirements: ${tenderSection.content}
Complexity: ${tenderSection.complexity}

Bidder Context:
${JSON.stringify(bidderContext, null, 2)}

Generate professional, detailed proposal content (200-300 words) that addresses all requirements and highlights the bidder's capabilities.`;

      const completion = await client.chat.completions.create({
        model: MODEL,
        messages: [
          { role: 'system', content: 'You are an expert proposal writer with deep knowledge of tender requirements and bidding processes.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
        max_tokens: 600
      });

      return {
        source: PROVIDER || 'openai',
        generatedContent: completion.choices[0].message.content,
        suggestions: [
          'Review and customize the generated content',
          'Add specific metrics from your past projects',
          'Include relevant certifications and compliance details'
        ]
      };
    } catch (error) {
      console.error('AI provider error:', error.message);
      return this._mockGenerateContent(tenderSection, bidderContext);
    }
  }

  async checkCompliance(tenderRequirements, proposalContent) {
    if (!USE_REAL_AI) {
      return this._mockCheckCompliance(tenderRequirements, proposalContent);
    }

    try {
      const prompt = `You are a compliance checking expert. Analyze if the proposal content meets the tender requirements.

Tender Requirements:
${tenderRequirements}

Proposal Content:
${proposalContent}

Analyze compliance and provide:
1. Status: COMPLIANT, PARTIAL, or MISSING
2. Score: 0-100
3. Issues: List of specific gaps or problems
4. Recommendations: Actionable suggestions to improve

Respond in JSON format: {"status": "...", "score": 0, "issues": [], "recommendations": []}`;

      const completion = await client.chat.completions.create({
        model: MODEL,
        messages: [
          { role: 'system', content: 'You are a meticulous compliance checker for tender proposals. Provide detailed, objective analysis.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 500,
        response_format: { type: 'json_object' }
      });

      const result = JSON.parse(completion.choices[0].message.content);
      return {
        source: PROVIDER || 'openai',
        status: result.status || 'PARTIAL',
        score: result.score || 50,
        issues: result.issues || [],
        recommendations: result.recommendations || []
      };
    } catch (error) {
      console.error('AI provider error:', error.message);
      return this._mockCheckCompliance(tenderRequirements, proposalContent);
    }
  }

  async generateInsights(tender, bidderProfile) {
    if (!USE_REAL_AI) {
      return this._mockGenerateInsights(tender, bidderProfile);
    }

    try {
      const prompt = `You are a strategic tender analysis expert. Analyze this tender opportunity for the bidder.

Tender:
Title: ${tender.title}
Description: ${tender.description}
Estimated Value: $${tender.estimatedValue}
Tags: ${tender.tags?.join(', ')}

Bidder Profile:
${JSON.stringify(bidderProfile, null, 2)}

Provide strategic insights in JSON format:
{
  "matchScore": 0-100,
  "strengths": ["...", "...", "..."],
  "concerns": ["...", "...", "..."],
  "recommendations": ["...", "...", "..."]
}

Be specific and actionable.`;

      const completion = await client.chat.completions.create({
        model: MODEL,
        messages: [
          { role: 'system', content: 'You are a strategic business analyst specializing in tender evaluation and opportunity assessment.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.6,
        max_tokens: 600,
        response_format: { type: 'json_object' }
      });

      return {
        source: PROVIDER || 'openai',
        ...JSON.parse(completion.choices[0].message.content)
      };
    } catch (error) {
      console.error('AI provider error:', error.message);
      return this._mockGenerateInsights(tender, bidderProfile);
    }
  }

  // Fallback mock methods
  _mockAnalyzeQuestion(context, question) {
    return {
      source: 'mock',
      answer: `Based on the tender requirements, ${question.toLowerCase().includes('critical') ? 'the critical requirements include technical specifications, compliance certifications, and proven track record in similar projects.' : 'I can help you understand various aspects of this tender. Please provide more specific details.'}`,
      confidence: 0.85,
      sources: []
    };
  }

  _mockGenerateContent(tenderSection, bidderContext) {
    return {
      source: 'mock',
      generatedContent: `Based on the requirements in ${tenderSection.sectionName}, our organization offers comprehensive solutions leveraging our expertise and proven methodologies. We have successfully delivered similar projects and meet all specified criteria.`,
      suggestions: [
        'Add specific metrics and KPIs',
        'Include relevant case studies',
        'Reference compliance certifications'
      ]
    };
  }

  _mockCheckCompliance(tenderRequirements, proposalContent) {
    const wordCount = proposalContent.split(/\s+/).length;
    const hasKeywords = tenderRequirements.toLowerCase().split(' ').some(word => 
      proposalContent.toLowerCase().includes(word)
    );

    let status = 'MISSING';
    let score = 0;

    if (wordCount > 0) {
      if (wordCount < 100) {
        status = 'PARTIAL';
        score = 40;
      } else if (hasKeywords) {
        status = 'COMPLIANT';
        score = 85;
      } else {
        status = 'PARTIAL';
        score = 60;
      }
    }

    return {
      source: 'mock',
      status,
      score,
      issues: status !== 'COMPLIANT' ? ['Content needs more detail', 'Missing key requirements'] : [],
      recommendations: ['Add specific examples', 'Include quantitative data']
    };
  }

  _mockGenerateInsights(tender, bidderProfile) {
    return {
      source: 'mock',
      matchScore: Math.floor(Math.random() * 30) + 70,
      strengths: [
        'Relevant experience in similar projects',
        'Technical capabilities align with requirements',
        'Strong compliance record'
      ],
      concerns: [
        'Competition level is high',
        'Timeline may be challenging',
        'Budget constraints'
      ],
      recommendations: [
        'Emphasize unique value propositions',
        'Highlight recent successful projects',
        'Form strategic partnerships if needed'
      ]
    };
  }
}

module.exports = new AIService();
