const express = require('express');
const {
  getPrescriptions,
  createPrescription,
  dispensePrescription,
  getLabTests,
  createLabTest,
  updateLabTest,
  getMedicines,
  createMedicine,
  restockMedicine,
} = require('../controllers/clinicalController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/prescriptions', protect, authorize('admin', 'doctor', 'receptionist', 'patient'), getPrescriptions);
router.post('/prescriptions', protect, authorize('admin', 'doctor'), createPrescription);
router.patch('/prescriptions/:id/dispense', protect, authorize('admin', 'receptionist'), dispensePrescription);

router.get('/labs', protect, authorize('admin', 'doctor', 'receptionist', 'patient'), getLabTests);
router.post('/labs', protect, authorize('admin', 'doctor', 'receptionist'), createLabTest);
router.patch('/labs/:id', protect, authorize('admin', 'doctor', 'receptionist'), updateLabTest);

router.get('/medicines', protect, authorize('admin', 'doctor', 'receptionist'), getMedicines);
router.post('/medicines', protect, authorize('admin', 'receptionist'), createMedicine);
router.patch('/medicines/:id/restock', protect, authorize('admin', 'receptionist'), restockMedicine);

module.exports = router;
