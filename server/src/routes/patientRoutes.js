const express = require('express');
const {
  getPatients,
  getPatientEMR,
  createPatient,
  updatePatient,
  deletePatient,
} = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('admin', 'doctor', 'receptionist'), getPatients);
router.post('/', protect, authorize('admin', 'receptionist'), createPatient);
router.get('/:id/emr', protect, authorize('admin', 'doctor', 'receptionist', 'patient'), getPatientEMR);
router.put('/:id', protect, authorize('admin', 'receptionist'), updatePatient);
router.delete('/:id', protect, authorize('admin'), deletePatient);

module.exports = router;
