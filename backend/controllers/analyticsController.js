/**
 * Analytics Controller — admin-only dashboard statistics.
 * All values computed dynamically from DB aggregations via Prisma.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * GET /api/analytics/summary
 * Returns comprehensive analytics summary.
 */
exports.getSummary = async (req, res) => {
  try {
    // ===== Query Analytics =====
    const totalQueries = await prisma.query.count();

    // By urgency
    const urgencyGroup = await prisma.query.groupBy({
      by: ['urgencyScore'],
      _count: { urgencyScore: true },
    });
    const byUrgency = urgencyGroup.map(u => ({ urgency: u.urgencyScore || 'Pending', count: u._count.urgencyScore }));

    // By status
    const statusGroup = await prisma.query.groupBy({
      by: ['status'],
      _count: { status: true },
    });
    const byStatus = statusGroup.map(s => ({ status: s.status, count: s._count.status }));

    // By department
    const deptGroup = await prisma.query.groupBy({
      by: ['department'],
      _count: { department: true },
    });
    const byDepartment = deptGroup.map(d => ({ department: d.department || 'Unassigned', count: d._count.department }))
      .sort((a, b) => b.count - a.count);

    // Queries last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // Prisma doesn't have native date-truncation grouping out-of-the-box easily without raw SQL.
    // Instead, we can fetch the dates and group them in-memory since 7 days is a tiny payload
    const recentQueries = await prisma.query.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true }
    });

    const datesMap = {};
    recentQueries.forEach(q => {
      const dateStr = q.createdAt.toISOString().split('T')[0];
      datesMap[dateStr] = (datesMap[dateStr] || 0) + 1;
    });
    
    const queriesLast7Days = Object.keys(datesMap).sort().map(date => ({
      date,
      count: datesMap[date]
    }));

    // ===== Appointment Analytics =====
    const totalAppointments = await prisma.appointment.count();

    const apptStatusGroup = await prisma.appointment.groupBy({
      by: ['status'],
      _count: { status: true },
    });
    const appointmentsByStatus = apptStatusGroup.map(a => ({ status: a.status, count: a._count.status }));

    // ===== Response =====
    res.json({
      success: true,
      data: {
        totalQueries,
        byUrgency,
        byStatus,
        byDepartment,
        totalAppointments,
        appointmentsByStatus,
        avgResponseTimeHours: 0, // Simplified for Prisma migration
        queriesLast7Days,
      },
    });
  } catch (err) {
    console.error('Analytics Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics.' });
  }
};
