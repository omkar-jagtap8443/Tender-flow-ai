const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

// AI Assistant endpoint
router.post('/chat', authMiddleware, async (req, res) => {
  try {
    const { message, context } = req.body;
    const aiService = require('../services/aiService');
    
    const response = await aiService.analyzeQuestion(context || {}, message);
    
    res.json({
      success: true,
      data: {
        message: response.answer,
        confidence: response.confidence
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

module.exports = router;
