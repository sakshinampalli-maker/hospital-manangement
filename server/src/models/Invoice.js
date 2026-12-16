const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, unique: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', default: null },
    items: [
      {
        description: { type: String, required: true },
        category: {
          type: String,
          enum: ['Consultation', 'Ward/Bed', 'Lab Test', 'Pharmacy', 'Procedure', 'Other'],
          default: 'Other',
        },
        qty: { type: Number, required: true, min: 1, default: 1 },
        unitPrice: { type: Number, required: true, min: 0 },
        total: { type: Number, required: true, min: 0 },
      },
    ],
    subtotal: { type: Number, required: true, default: 0 },
    discount: { type: Number, default: 0, min: 0 },
    taxPercent: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, default: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['Pending', 'Partial', 'Paid'],
      default: 'Pending',
    },
    paymentMethod: {
      type: String,
      enum: ['Unpaid', 'Cash', 'Card', 'UPI', 'Insurance'],
      default: 'Unpaid',
    },
    paidAt: { type: Date, default: null },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

invoiceSchema.pre('save', async function generateInvoiceNo(next) {
  if (!this.invoiceNumber) {
    const count = await this.constructor.countDocuments();
    this.invoiceNumber = `INV-${String(8001 + count + Math.floor(Math.random() * 50)).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);
