const performanceMetrics = {
  requests: 0,
  errors: 0,
  totalResponseTime: 0,
  slowQueries: []
};

const performanceMiddleware = (req, res, next) => {
  const start = Date.now();
  
  performanceMetrics.requests++;

  res.on('finish', () => {
    const duration = Date.now() - start;
    performanceMetrics.totalResponseTime += duration;

    if (duration > 1000) { // Log slow requests
      performanceMetrics.slowQueries.push({
        path: req.path,
        method: req.method,
        duration,
        timestamp: new Date()
      });

      // Keep only last 50 slow queries
      if (performanceMetrics.slowQueries.length > 50) {
        performanceMetrics.slowQueries.shift();
      }
    }

    if (res.statusCode >= 400) {
      performanceMetrics.errors++;
    }
  });

  next();
};

module.exports = performanceMiddleware;
