const mongoose = require('mongoose');

const wardBedSchema = new mongoose.Schema(
  {
    bedNumber: { type: String, required: true, unique: true, trim: true },
    wardName: { type: String, required: true, trim: true },
    wardType: {
      type: String,
      enum: ['General', 'Semi-Private', 'Private', 'ICU', 'Maternity'],
      required: true,
    },
    dailyCharge: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['Available', 'Occupied', 'Cleaning'],
      default: 'Available',
    },
    currentPatient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', default: null },
    attendingDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
    admissionDiagnosis: { type: String, default: '' },
    admittedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WardBed', wardBedSchema);
