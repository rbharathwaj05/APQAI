/**
 * Appointment Controller — booking, availability, and status management.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * GET /api/appointments/availability?doctorId=...&date=...
 * Return booked time slots for a specific doctor on a given date.
 */
exports.getAvailability = async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({ success: false, message: 'doctorId and date are required.' });
    }

    // Parse date range for the given day
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const booked = await prisma.appointment.findMany({
      where: {
        doctorId,
        date: { gte: dayStart, lte: dayEnd },
        status: { not: 'Cancelled' },
      },
      select: { time: true },
    });

    const bookedSlots = booked.map((a) => a.time);

    // All possible slots
    const allSlots = [
      '09:00-09:30', '09:30-10:00', '10:00-10:30', '10:30-11:00',
      '11:00-11:30', '11:30-12:00', '14:00-14:30', '14:30-15:00',
      '15:00-15:30', '15:30-16:00', '16:00-16:30', '16:30-17:00',
    ];

    const availableSlots = allSlots.filter((s) => !bookedSlots.includes(s));

    res.json({
      success: true,
      data: { doctorId, date, bookedSlots, availableSlots },
    });
  } catch (err) {
    console.error('Availability Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch availability.' });
  }
};

/**
 * POST /api/appointments
 * Book a new appointment — checks slot availability.
 */
exports.createAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, reason } = req.body;

    if (!doctorId || !date || !timeSlot) {
      return res.status(400).json({ success: false, message: 'doctorId, date, and timeSlot are required.' });
    }

    // Verify doctor exists
    const doctor = await prisma.user.findUnique({ where: { id: doctorId } });
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    // Check if slot is already taken
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const existing = await prisma.appointment.findFirst({
      where: {
        doctorId,
        date: { gte: dayStart, lte: dayEnd },
        time: timeSlot,
        status: { not: 'Cancelled' },
      }
    });

    if (existing) {
      return res.status(409).json({ success: false, message: 'This time slot is already booked.' });
    }

    // Create appointment
    const appointment = await prisma.appointment.create({
      data: {
        patientId: req.user.id,
        doctorId,
        date: new Date(date),
        time: timeSlot,
        reason,
        status: 'Pending',
      },
      include: { doctor: { select: { name: true } } }
    });

    const { createNotification } = require('../services/notificationService');
    const dateStr = new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    
    await createNotification(
      req.user.id,
      'appointment_confirmed',
      `Your appointment with Dr. ${appointment.doctor.name || 'TBD'} on ${dateStr} at ${timeSlot} is confirmed.`,
      appointment.id
    );

    res.status(201).json({ success: true, data: appointment });
  } catch (err) {
    console.error('Create Appointment Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to book appointment.' });
  }
};

/**
 * GET /api/appointments
 * Patient sees own; doctor sees their own; staff/admin sees all.
 */
exports.getAppointments = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'patient') {
      filter.patientId = req.user.id;
    } else if (req.user.role === 'doctor') {
      filter.doctorId = req.user.id;
    }
    // receptionist and admin see all

    if (req.query.status) filter.status = req.query.status;

    const appointments = await prisma.appointment.findMany({
      where: filter,
      include: {
        patient: { select: { name: true, email: true, phone: true } },
        doctor: { select: { name: true, email: true, department: true } }
      },
      orderBy: [
        { date: 'desc' },
        { time: 'asc' }
      ]
    });

    res.json({ success: true, data: appointments });
  } catch (err) {
    console.error('Get Appointments Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch appointments.' });
  }
};

/**
 * PUT /api/appointments/:id/cancel
 * Cancel an appointment (patient or staff).
 */
exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await prisma.appointment.findUnique({ where: { id: req.params.id } });
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    // Patients can only cancel their own
    if (req.user.role === 'patient' && appointment.patientId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status: 'Cancelled' }
    });

    const { createNotification } = require('../services/notificationService');
    const dateStr = new Date(updatedAppointment.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    
    await createNotification(
      updatedAppointment.patientId,
      'status_update',
      `Your appointment on ${dateStr} has been cancelled.`,
      updatedAppointment.id
    );

    res.json({ success: true, data: updatedAppointment });
  } catch (err) {
    console.error('Cancel Appointment Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to cancel appointment.' });
  }
};

/**
 * PUT /api/appointments/:id/status
 * Staff updates appointment status.
 */
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['Pending', 'Confirmed', 'Cancelled', 'Completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const appointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status }
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    const { createNotification } = require('../services/notificationService');
    await createNotification(
      appointment.patientId,
      'status_update',
      `Your appointment ${appointment.id} status updated to ${status}.`,
      appointment.id
    );

    res.json({ success: true, data: appointment });
  } catch (err) {
    console.error('Update Appointment Status Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update appointment status.' });
  }
};
