const mongoose = require('mongoose');

const labTestSchema = new mongoose.Schema(
  {
    orderCode: { type: String, unique: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    prescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription', default: null },
    testName: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Hematology', 'Biochemistry', 'Radiology', 'Microbiology', 'Cardiology', 'Pathology'],
      default: 'Pathology',
    },
    normalRange: { type: String, default: 'See reference' },
    resultValue: { type: String, default: '' },
    unit: { type: String, default: '' },
    remarks: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Sample Collected', 'Completed'],
      default: 'Pending',
    },
    price: { type: Number, required: true, default: 500 },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

labTestSchema.pre('save', async function generateOrderCode(next) {
  if (!this.orderCode) {
    const count = await this.constructor.countDocuments();
    this.orderCode = `LAB-${String(2001 + count + Math.floor(Math.random() * 50)).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('LabTest', labTestSchema);
