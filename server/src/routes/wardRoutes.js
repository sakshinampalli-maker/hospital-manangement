const express = require('express');
const {
  getBeds,
  createBed,
  admitPatient,
  dischargePatient,
  updateBedStatus,
} = require('../controllers/wardController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/beds', protect, authorize('admin', 'doctor', 'receptionist'), getBeds);
router.post('/beds', protect, authorize('admin'), createBed);
router.post('/beds/:id/admit', protect, authorize('admin', 'doctor', 'receptionist'), admitPatient);
router.post('/beds/:id/discharge', protect, authorize('admin', 'doctor', 'receptionist'), dischargePatient);
router.patch('/beds/:id/status', protect, authorize('admin', 'receptionist'), updateBedStatus);

module.exports = router;
