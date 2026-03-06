/**
 * Notification Routes — /api/notifications
 */

const router = require('express').Router();
const { verifyToken } = require('../middleware/auth');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require('../controllers/notificationController');

// Get notifications for logged-in user
router.get('/', verifyToken, getNotifications);

// Mark all as read (must come before /:id to avoid route conflict)
router.put('/read-all', verifyToken, markAllAsRead);

// Mark single notification as read
router.put('/:id/read', verifyToken, markAsRead);

module.exports = router;
