const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

exports.getAppointments = async (req, res, next) => {
  try {
    const { status, date, doctorId } = req.query;
    const query = {};
    if (status && status !== 'All') query.status = status;
    if (date) query.date = date;
    if (doctorId) query.doctor = doctorId;

    if (req.user.role === 'patient') {
      if (!req.user.patientProfile) return res.json({ appointments: [] });
      query.patient = req.user.patientProfile;
    }

    if (req.user.role === 'doctor' && req.query.mine === 'true' && req.user.doctorProfile) {
      query.doctor = req.user.doctorProfile;
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name uhid age gender phone bloodGroup allergies')
      .populate('doctor', 'name specialization consultationFee')
      .populate('department', 'name code')
      .sort({ date: -1, createdAt: -1 });

    res.json({ appointments });
  } catch (err) {
    next(err);
  }
};

exports.createAppointment = async (req, res, next) => {
  try {
    let { patient, doctor, department, date, timeSlot, type, reason, vitals, notes } = req.body;

    if (req.user.role === 'patient') {
      patient = req.user.patientProfile;
    }

    const docObj = await Doctor.findById(doctor);
    if (!docObj) return res.status(404).json({ message: 'Selected doctor not found' });
    if (!department) department = docObj.department;

    const appointment = await Appointment.create({
      patient,
      doctor,
      department,
      date,
      timeSlot,
      type: type || 'OPD',
      reason,
      vitals,
      notes,
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'name uhid age gender phone bloodGroup')
      .populate('doctor', 'name specialization consultationFee')
      .populate('department', 'name code');

    res.status(201).json({ appointment: populated });
  } catch (err) {
    next(err);
  }
};

exports.bookPublicAppointment = async (req, res, next) => {
  try {
    const { name, phone, email, age, gender, doctorId, date, timeSlot, reason } = req.body;
    if (!name || !phone || !doctorId || !date || !timeSlot || !reason) {
      return res.status(400).json({ message: 'Please complete all required booking fields' });
    }

    const docObj = await Doctor.findById(doctorId);
    if (!docObj) return res.status(404).json({ message: 'Selected doctor not found' });

    let patient = await Patient.findOne({ phone: phone.trim() });
    if (!patient) {
      patient = await Patient.create({
        name: name.trim(),
        phone: phone.trim(),
        email: email ? email.trim().toLowerCase() : '',
        age: Number(age) || 30,
        gender: gender || 'Other',
      });
    }

    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: docObj._id,
      department: docObj.department,
      date,
      timeSlot,
      type: 'OPD',
      reason: reason.trim(),
      status: 'Scheduled',
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'name uhid phone')
      .populate('doctor', 'name specialization consultationFee')
      .populate('department', 'name');

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, vitals, notes } = req.body;
    const update = {};
    if (status) update.status = status;
    if (vitals) update.vitals = vitals;
    if (notes !== undefined) update.notes = notes;

    const appointment = await Appointment.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    })
      .populate('patient', 'name uhid age gender phone bloodGroup allergies')
      .populate('doctor', 'name specialization consultationFee')
      .populate('department', 'name code');

    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment });
  } catch (err) {
    next(err);
  }
};
