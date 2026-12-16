const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    genericName: { type: String, default: '' },
    category: {
      type: String,
      enum: ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'IV Fluid', 'Inhaler'],
      default: 'Tablet',
    },
    batchNumber: { type: String, required: true, trim: true },
    expiryDate: { type: String, required: true },
    stock: { type: Number, required: true, min: 0 },
    minStock: { type: Number, default: 25 },
    unitPrice: { type: Number, required: true, min: 0 },
    manufacturer: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Medicine', medicineSchema);
