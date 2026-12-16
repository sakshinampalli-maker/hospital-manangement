const express = require('express');
const {
  getInvoices,
  createInvoice,
  recordPayment,
} = require('../controllers/billingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/invoices', protect, authorize('admin', 'receptionist', 'patient'), getInvoices);
router.post('/invoices', protect, authorize('admin', 'receptionist'), createInvoice);
router.post('/invoices/:id/pay', protect, authorize('admin', 'receptionist'), recordPayment);

module.exports = router;
