const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema(
  {
    rxCode: { type: String, unique: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', default: null },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    symptoms: { type: String, default: '' },
    diagnosis: { type: String, required: true, trim: true },
    medicines: [
      {
        medicineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', default: null },
        name: { type: String, required: true },
        dosage: { type: String, required: true },
        frequency: { type: String, required: true },
        duration: { type: String, required: true },
        instructions: { type: String, default: 'After food' },
      },
    ],
    labTestsOrdered: { type: [String], default: [] },
    advice: { type: String, default: '' },
    followUpDate: { type: String, default: '' },
    dispensed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

prescriptionSchema.pre('save', async function generateRxCode(next) {
  if (!this.rxCode) {
    const count = await this.constructor.countDocuments();
    this.rxCode = `RX-${String(5001 + count + Math.floor(Math.random() * 50)).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Prescription', prescriptionSchema);
