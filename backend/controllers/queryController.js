/**
 * Query Controller — patient symptom queries with Ollama AI integration.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { createNotification } = require('../services/notificationService');
const { analyzeUrgency, routeToDepartment, summarizeSymptoms } = require('../services/ollamaService');

/**
 * POST /api/queries
 * Patient submits symptoms → Ollama analyzes (3 functions) → save to DB → notify patient.
 */
exports.createQuery = async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || !symptoms.trim()) {
      return res.status(400).json({ success: false, message: 'Symptoms description is required.' });
    }

    // Call all three Ollama AI functions in parallel
    let urgencyResult, departmentResult, summaryResult;
    try {
      [urgencyResult, departmentResult, summaryResult] = await Promise.all([
        analyzeUrgency(symptoms),
        routeToDepartment(symptoms),
        summarizeSymptoms(symptoms),
      ]);
    } catch (aiErr) {
      console.error('Ollama AI Error (non-fatal):', aiErr.message || aiErr);
      // Use safe defaults if Ollama is down
      urgencyResult = { urgency: 'Medium', reasoning: 'AI unavailable — defaulted to Medium.' };
      departmentResult = { department: 'General Medicine', confidence: 'low' };
      summaryResult = { summary: symptoms.substring(0, 200), keySymptoms: [], duration: 'unknown', severity: 'not specified' };
    }

    // Create query
    const query = await prisma.query.create({
      data: {
        queryId: `Q-${Date.now().toString().slice(-6)}`,
        patientId: req.user.id,
        symptoms: symptoms.trim(),
        urgencyScore: urgencyResult.urgency,
        department: departmentResult.department,
        summary: summaryResult.summary,
        status: 'Submitted',
      }
    });

    // Create notification for patient using the service
    await createNotification(
      req.user.id,
      'status_update',
      `Your query ${query.queryId} has been received.`,
      query.queryId
    );

    res.status(201).json({ success: true, data: query });
  } catch (err) {
    console.error('Create Query Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to submit query.' });
  }
};

/**
 * GET /api/queries
 * Patient sees own queries; staff/admin sees all (optionally filtered).
 */
exports.getQueries = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'patient') {
      filter.patientId = req.user.id;
    } else if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.urgency) filter.urgencyScore = req.query.urgency;
    if (req.query.department) filter.department = req.query.department;

    const queries = await prisma.query.findMany({
      where: filter,
      include: {
        patient: { select: { name: true, email: true } },
        assignedTo: { select: { name: true, email: true, role: true } }
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: queries });
  } catch (err) {
    console.error('Get Queries Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch queries.' });
  }
};

/**
 * GET /api/queries/:queryId
 * Detail view of a single query.
 */
exports.getQueryById = async (req, res) => {
  try {
    const query = await prisma.query.findUnique({
      where: { queryId: req.params.queryId },
      include: {
        patient: { select: { id: true, name: true, email: true, phone: true, gender: true, dateOfBirth: true } },
        assignedTo: { select: { name: true, email: true, role: true, department: true } }
      }
    });

    if (!query) {
      return res.status(404).json({ success: false, message: 'Query not found.' });
    }

    // Patients can only see their own queries
    if (req.user.role === 'patient' && query.patientId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, data: query });
  } catch (err) {
    console.error('Get Query Detail Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch query.' });
  }
};

/**
 * PUT /api/queries/:queryId/respond
 * Staff posts reply → status becomes 'Responded' → notify patient.
 */
exports.respondToQuery = async (req, res) => {
  try {
    const { reply } = req.body;

    if (!reply || !reply.trim()) {
      return res.status(400).json({ success: false, message: 'Reply text is required.' });
    }

    const updatedQuery = await prisma.query.update({
      where: { queryId: req.params.queryId },
      data: {
        staffReply: reply.trim(),
        status: 'Responded',
        assignedToId: req.user.id,
      }
    });

    // Notify patient
    await prisma.notification.create({
      data: {
        userId: query.patientId,
        type: 'query_replied',
        message: `Your query (${query.queryId}) has been reviewed and responded to by medical staff.`,
        linkedId: query.queryId,
      }
    });

    res.json({ success: true, data: updatedQuery });
  } catch (err) {
    console.error('Respond Query Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to respond to query.' });
  }
};

/**
 * PUT /api/queries/:queryId/status
 * Staff updates query status only.
 */
exports.updateQueryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['Submitted', 'Under Review', 'Responded', 'Closed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const query = await prisma.query.update({
      where: { queryId: req.params.queryId },
      data: { status }
    });

    if (!query) {
      return res.status(404).json({ success: false, message: 'Query not found.' });
    }

    // Notify patient of status change using the service
    await createNotification(
      query.patientId,
      'status_update',
      `Your query (${query.queryId}) status has been updated to "${status}".`,
      query.queryId
    );

    res.json({ success: true, data: query });
  } catch (err) {
    console.error('Update Query Status Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update query status.' });
  }
};
