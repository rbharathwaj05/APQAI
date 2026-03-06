/**
 * Ollama Routes — /api/ollama
 * Live AI analysis preview for the patient symptom form.
 */

const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const {
  analyzeUrgency,
  routeToDepartment,
  summarizeSymptoms,
  suggestReply,
} = require('../services/ollamaService');

/**
 * POST /api/ollama/analyze
 * Accepts { symptoms }, calls all three analysis functions in parallel,
 * returns combined result for live preview in the patient form.
 */
router.post('/analyze', verifyToken, async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || !symptoms.trim()) {
      return res.status(400).json({ success: false, message: 'Symptoms text is required.' });
    }

    // Run all three analyses in parallel for speed
    const [urgencyResult, departmentResult, summaryResult] = await Promise.all([
      analyzeUrgency(symptoms),
      routeToDepartment(symptoms),
      summarizeSymptoms(symptoms),
    ]);

    res.json({
      success: true,
      data: {
        urgency: urgencyResult.urgency,
        reasoning: urgencyResult.reasoning,
        department: departmentResult.department,
        confidence: departmentResult.confidence,
        summary: summaryResult.summary,
        keySymptoms: summaryResult.keySymptoms,
        duration: summaryResult.duration,
        severity: summaryResult.severity,
      },
    });
  } catch (err) {
    console.error('Ollama Analyze Error:', err.message || err);
    res.status(502).json({
      success: false,
      message: err.message || 'AI analysis failed. Ensure Ollama is running.',
      code: err.code || 'OLLAMA_ERROR',
    });
  }
});

/**
 * POST /api/ollama/suggest-reply
 * Accepts { queryId }, fetches context from DB, calls suggestReply, returns draft.
 * Protected: staff/admin only.
 */
router.post('/suggest-reply', verifyToken, requireRole('doctor', 'receptionist', 'admin'), async (req, res) => {
  try {
    const { queryId } = req.body;
    if (!queryId) return res.status(400).json({ success: false, message: 'queryId is required.' });

    const Query = require('../models/Query');
    const query = await Query.findOne({ queryId }).populate('patientId', 'name');
    
    if (!query) {
      return res.status(404).json({ success: false, message: 'Query not found.' });
    }

    const context = {
      symptoms: query.symptoms,
      summary: query.summary,
      urgency: query.urgencyScore,
      department: query.department,
      patientName: query.patientId?.name || 'Patient',
    };

    const result = await suggestReply(context);

    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error('Ollama Suggest Reply Error:', err.message || err);
    res.status(502).json({
      success: false,
      message: err.message || 'AI reply suggestion failed. Ensure Ollama is running.',
      code: err.code || 'OLLAMA_ERROR',
    });
  }
});

module.exports = router;
