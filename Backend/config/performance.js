module.exports = {
  // Database Connection Pool
  mongodb: {
    maxPoolSize: 50,
    minPoolSize: 10,
    maxIdleTimeMS: 30000,
    waitQueueTimeoutMS: 5000,
    serverSelectionTimeoutMS: 5000
  },

  // Caching Strategy
  cache: {
    ttl: {
      tenderList: 300, // 5 minutes
      tenderDetail: 600, // 10 minutes
      userProfile: 900, // 15 minutes
      sections: 600
    },
    maxSize: 100 // Maximum cached items
  },

  // Request Rate Limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
  },

  // Pagination Defaults
  pagination: {
    defaultLimit: 10,
    maxLimit: 100
  },

  // File Upload
  upload: {
    maxFileSize: 50 * 1024 * 1024, // 50MB
    allowedMimeTypes: ['application/pdf'],
    tempDir: './temp/uploads'
  },

  // AI Request Optimization
  ai: {
    maxConcurrentRequests: 5,
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000
  }
};