const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    uhid: { type: String, unique: true, trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 130 },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
      default: 'Unknown',
    },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true, default: '' },
    address: { type: String, default: '' },
    allergies: { type: String, default: 'None reported' },
    chronicConditions: { type: String, default: 'None' },
    emergencyContactName: { type: String, default: '' },
    emergencyContactPhone: { type: String, default: '' },
    insuranceProvider: { type: String, default: 'Self-Pay' },
    insuranceNumber: { type: String, default: '' },
  },
  { timestamps: true }
);

patientSchema.pre('save', async function generateUhid(next) {
  if (!this.uhid) {
    const count = await this.constructor.countDocuments();
    this.uhid = `UHID-${String(1001 + count + Math.floor(Math.random() * 90)).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Patient', patientSchema);
