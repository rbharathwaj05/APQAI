const { chatWithPatient } = require('../services/ollamaService');

/**
 * @desc    Process incoming chat messages from patient
 * @route   POST /api/chat
 * @access  Private (Patient only)
 */
exports.sendMessage = async (req, res, next) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    // Call Ollama service
    const replyText = await chatWithPatient(message, history || []);

    res.json({
      success: true,
      data: {
        response: replyText
      }
    });

  } catch (err) {
    if (err.code === 'OLLAMA_ERROR') {
      res.status(503).json({ success: false, message: 'Medical AI service is currently unavailable.' });
    } else {
      next(err);
    }
  }
};
