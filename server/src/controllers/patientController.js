const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const LabTest = require('../models/LabTest');
const Invoice = require('../models/Invoice');
const WardBed = require('../models/WardBed');

exports.getPatients = async (req, res, next) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query = {
        $or: [{ name: regex }, { uhid: regex }, { phone: regex }, { email: regex }],
      };
    }
    const patients = await Patient.find(query).sort({ createdAt: -1 });
    res.json({ patients });
  } catch (err) {
    next(err);
  }
};

exports.getPatientEMR = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    if (
      req.user.role === 'patient' &&
      String(req.user.patientProfile) !== String(patient._id)
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const [appointments, prescriptions, labTests, invoices, currentBed] = await Promise.all([
      Appointment.find({ patient: patient._id })
        .populate('doctor', 'name specialization')
        .populate('department', 'name')
        .sort({ date: -1, createdAt: -1 }),
      Prescription.find({ patient: patient._id })
        .populate('doctor', 'name specialization qualification')
        .sort({ createdAt: -1 }),
      LabTest.find({ patient: patient._id })
        .populate('doctor', 'name')
        .sort({ createdAt: -1 }),
      Invoice.find({ patient: patient._id }).sort({ createdAt: -1 }),
      WardBed.findOne({ currentPatient: patient._id, status: 'Occupied' }).populate(
        'attendingDoctor',
        'name'
      ),
    ]);

    res.json({
      patient,
      appointments,
      prescriptions,
      labTests,
      invoices,
      currentBed,
    });
  } catch (err) {
    next(err);
  }
};

exports.createPatient = async (req, res, next) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json({ patient });
  } catch (err) {
    next(err);
  }
};

exports.updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json({ patient });
  } catch (err) {
    next(err);
  }
};

exports.deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json({ message: 'Patient removed' });
  } catch (err) {
    next(err);
  }
};
