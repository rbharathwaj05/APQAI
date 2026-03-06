const express = require('express');
const router = express.Router();
const { sendMessage } = require('../controllers/chatController');
const { verifyToken, requireRole } = require('../middleware/auth');

// All chat routes require patient authentication
router.use(verifyToken);
router.use(requireRole('patient'));

router.post('/', sendMessage);

module.exports = router;
