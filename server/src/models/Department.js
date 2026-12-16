const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '' },
    floor: { type: String, default: 'Ground Floor' },
    headDoctorName: { type: String, default: '' },
    icon: { type: String, default: 'Stethoscope' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema);
