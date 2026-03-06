/**
 * Notification Controller — list, read, and read-all notifications.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * GET /api/notifications
 * Get all notifications for the logged-in user, newest first.
 */
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json({ success: true, data: notifications });
  } catch (err) {
    console.error('Get Notifications Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
  }
};

/**
 * PUT /api/notifications/:id/read
 * Mark a single notification as read.
 */
exports.markAsRead = async (req, res) => {
  try {
    // Prisma does not have findOneAndUpdate with multi-field where clause directly in the findOneAndUpdate equivalent (update requires unique where).
    // We must find first, then update.
    const notif = await prisma.notification.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!notif) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    const notification = await prisma.notification.update({
      where: { id: notif.id },
      data: { read: true }
    });

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    res.json({ success: true, data: notification });
  } catch (err) {
    console.error('Mark Read Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to mark notification as read.' });
  }
};

/**
 * PUT /api/notifications/read-all
 * Mark all notifications as read for the logged-in user.
 */
exports.markAllAsRead = async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, read: false },
      data: { read: true }
    });

    res.json({ success: true, data: { message: 'All notifications marked as read.' } });
  } catch (err) {
    console.error('Mark All Read Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to mark notifications as read.' });
  }
};
