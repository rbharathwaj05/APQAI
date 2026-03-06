/**
 * Notification Service — createNotification helper.
 * Called from query and appointment controllers.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Create a notification for a user.
 * @param {string} userId - Recipient user ID (ObjectId)
 * @param {string} type - 'status_update' | 'query_replied' | 'appointment_confirmed' | 'reminder'
 * @param {string} message - Human-readable message text
 * @param {string} linkedId - Query ID (Q-XXXX) or appointment ID (A-XXXX), optional
 * @returns {Promise<Notification>} The created notification document
 */
async function createNotification(userId, type, message, linkedId = null) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        message,
        linkedId,
        read: false,
      }
    });
    return notification;
  } catch (err) {
    // Non-fatal — log but don't rethrow to avoid breaking main flows
    console.error('[NotificationService] Failed to create notification:', err.message);
    return null;
  }
}

module.exports = { createNotification };
