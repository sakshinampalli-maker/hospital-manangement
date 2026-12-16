const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentCode: { type: String, unique: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    type: {
      type: String,
      enum: ['OPD', 'Follow-up', 'Emergency', 'Teleconsultation'],
      default: 'OPD',
    },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Scheduled', 'Checked-In', 'In Consultation', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    vitals: {
      bp: { type: String, default: '' },
      temperature: { type: String, default: '' },
      pulse: { type: String, default: '' },
      spo2: { type: String, default: '' },
      weight: { type: String, default: '' },
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

appointmentSchema.pre('save', async function generateCode(next) {
  if (!this.appointmentCode) {
    const count = await this.constructor.countDocuments();
    this.appointmentCode = `APT-${String(1001 + count + Math.floor(Math.random() * 90)).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);
