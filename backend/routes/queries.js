/**
 * Query Routes — /api/queries
 */

const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const {
  createQuery,
  getQueries,
  getQueryById,
  respondToQuery,
  updateQueryStatus,
} = require('../controllers/queryController');

// Patient submits a query
router.post('/', verifyToken, createQuery);

// List queries (patients see own, staff see all)
router.get('/', verifyToken, getQueries);

// Single query detail
router.get('/:queryId', verifyToken, getQueryById);

// Staff responds to query
router.put('/:queryId/respond', verifyToken, requireRole('doctor', 'receptionist', 'admin'), respondToQuery);

// Staff updates query status
router.put('/:queryId/status', verifyToken, requireRole('doctor', 'receptionist', 'admin'), updateQueryStatus);

module.exports = router;
