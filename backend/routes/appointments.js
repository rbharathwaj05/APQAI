/**
 * Appointment Routes — /api/appointments
 */

const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const {
  getAvailability,
  createAppointment,
  getAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');

// Get all doctors (for booking — accessible to logged-in patients)
router.get('/doctors', verifyToken, async (req, res) => {
  try {
    const User = require('../models/User');
    const doctors = await User.find({ role: 'doctor' }, '_id name department email');
    res.json({ success: true, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch doctors.' });
  }
});

// Check availability (any authenticated user)
router.get('/availability', verifyToken, getAvailability);

// List appointments (role-based)
router.get('/', verifyToken, getAppointments);

// Book appointment
router.post('/', verifyToken, createAppointment);

// Cancel appointment (patient or staff)
router.put('/:id/cancel', verifyToken, cancelAppointment);

// Staff updates status
router.put('/:id/status', verifyToken, requireRole('doctor', 'receptionist', 'admin'), updateAppointmentStatus);

module.exports = router;
