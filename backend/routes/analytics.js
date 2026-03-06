/**
 * Analytics Routes — /api/analytics (admin only)
 */

const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const { getSummary } = require('../controllers/analyticsController');

router.get('/summary', verifyToken, requireRole('admin'), getSummary);

module.exports = router;
