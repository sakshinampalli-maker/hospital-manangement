const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'arogyacare_hms_dev_secret_2026', {
    expiresIn: '7d',
  });

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('doctorProfile')
      .populate('patientProfile');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const userObj = user.toObject();
    delete userObj.password;

    res.json({
      token: generateToken(user._id),
      user: userObj,
    });
  } catch (err) {
    next(err);
  }
};

exports.registerPatient = async (req, res, next) => {
  try {
    const { name, email, password, phone, age, gender, bloodGroup, address } = req.body;
    if (!name || !email || !password || !phone || !age || !gender) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const patient = await Patient.create({
      name,
      age: Number(age),
      gender,
      bloodGroup: bloodGroup || 'Unknown',
      phone,
      email: email.toLowerCase(),
      address: address || '',
    });

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'patient',
      phone,
      patientProfile: patient._id,
    });

    patient.user = user._id;
    await patient.save();

    const fullUser = await User.findById(user._id).populate('patientProfile');

    res.status(201).json({
      token: generateToken(user._id),
      user: fullUser,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({ path: 'doctorProfile', populate: { path: 'department' } })
      .populate('patientProfile');
    res.json({ user });
  } catch (err) {
    next(err);
  }
};
