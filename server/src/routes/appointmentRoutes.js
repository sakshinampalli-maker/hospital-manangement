const express = require('express');
const {
  getAppointments,
  createAppointment,
  bookPublicAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/public', bookPublicAppointment);
router.get('/', protect, authorize('admin', 'doctor', 'receptionist', 'patient'), getAppointments);
router.post('/', protect, authorize('admin', 'receptionist', 'patient'), createAppointment);
router.patch('/:id/status', protect, authorize('admin', 'doctor', 'receptionist', 'patient'), updateAppointmentStatus);

module.exports = router;
