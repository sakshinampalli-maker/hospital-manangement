const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const User = require('../models/User');

exports.getDoctors = async (req, res, next) => {
  try {
    const { department, search } = req.query;
    const query = {};
    if (department) query.department = department;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { specialization: regex }, { qualification: regex }];
    }
    const doctors = await Doctor.find(query)
      .populate('department', 'name code floor')
      .sort({ name: 1 });
    res.json({ doctors });
  } catch (err) {
    next(err);
  }
};

exports.createDoctor = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      department,
      specialization,
      qualification,
      experienceYears,
      consultationFee,
      status,
      createLogin,
      password,
    } = req.body;

    const doctor = await Doctor.create({
      name,
      email,
      phone,
      department,
      specialization,
      qualification,
      experienceYears: Number(experienceYears) || 5,
      consultationFee: Number(consultationFee) || 600,
      status: status || 'Available',
    });

    if (createLogin) {
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (!exists) {
        const user = await User.create({
          name,
          email: email.toLowerCase(),
          password: password || 'password123',
          role: 'doctor',
          phone,
          doctorProfile: doctor._id,
        });
        doctor.user = user._id;
        await doctor.save();
      }
    }

    const populated = await doctor.populate('department', 'name code floor');
    res.status(201).json({ doctor: populated });
  } catch (err) {
    next(err);
  }
};

exports.updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('department', 'name code floor');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json({ doctor });
  } catch (err) {
    next(err);
  }
};

exports.deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json({ message: 'Doctor removed' });
  } catch (err) {
    next(err);
  }
};

exports.getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json({ departments });
  } catch (err) {
    next(err);
  }
};

exports.createDepartment = async (req, res, next) => {
  try {
    const department = await Department.create(req.body);
    res.status(201).json({ department });
  } catch (err) {
    next(err);
  }
};
