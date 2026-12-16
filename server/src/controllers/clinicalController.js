const Prescription = require('../models/Prescription');
const LabTest = require('../models/LabTest');
const Medicine = require('../models/Medicine');
const Appointment = require('../models/Appointment');

exports.getPrescriptions = async (req, res, next) => {
  try {
    const query = {};
    if (req.user.role === 'patient') {
      if (!req.user.patientProfile) return res.json({ prescriptions: [] });
      query.patient = req.user.patientProfile;
    }
    const prescriptions = await Prescription.find(query)
      .populate('patient', 'name uhid age gender phone bloodGroup allergies')
      .populate('doctor', 'name specialization qualification')
      .sort({ createdAt: -1 });
    res.json({ prescriptions });
  } catch (err) {
    next(err);
  }
};

exports.createPrescription = async (req, res, next) => {
  try {
    const {
      appointmentId,
      patientId,
      doctorId,
      symptoms,
      diagnosis,
      medicines,
      labTestsOrdered,
      advice,
      followUpDate,
      vitals,
    } = req.body;

    const resolvedDoctor = doctorId || req.user.doctorProfile;
    if (!patientId || !resolvedDoctor || !diagnosis) {
      return res.status(400).json({ message: 'Patient, doctor, and diagnosis are required' });
    }

    const prescription = await Prescription.create({
      appointment: appointmentId || null,
      patient: patientId,
      doctor: resolvedDoctor,
      symptoms: symptoms || '',
      diagnosis,
      medicines: medicines || [],
      labTestsOrdered: labTestsOrdered || [],
      advice: advice || '',
      followUpDate: followUpDate || '',
    });

    if (appointmentId) {
      const updateApt = { status: 'Completed' };
      if (vitals) updateApt.vitals = vitals;
      await Appointment.findByIdAndUpdate(appointmentId, updateApt);
    }

    if (Array.isArray(labTestsOrdered) && labTestsOrdered.length > 0) {
      const testPrices = {
        'Complete Blood Count (CBC)': 450,
        'Lipid Profile': 850,
        'HbA1c': 600,
        'Liver Function Test (LFT)': 750,
        'Kidney Function Test (KFT)': 750,
        'ECG (12-Lead)': 400,
        'Chest X-Ray': 650,
        'Thyroid Profile (T3/T4/TSH)': 700,
      };
      for (const testName of labTestsOrdered) {
        if (!testName.trim()) continue;
        await LabTest.create({
          patient: patientId,
          doctor: resolvedDoctor,
          prescription: prescription._id,
          testName: testName.trim(),
          category: testName.toLowerCase().includes('x-ray')
            ? 'Radiology'
            : testName.toLowerCase().includes('ecg')
              ? 'Cardiology'
              : 'Biochemistry',
          price: testPrices[testName.trim()] || 550,
        });
      }
    }

    const populated = await Prescription.findById(prescription._id)
      .populate('patient', 'name uhid age gender phone bloodGroup allergies')
      .populate('doctor', 'name specialization qualification');

    res.status(201).json({ prescription: populated });
  } catch (err) {
    next(err);
  }
};

exports.dispensePrescription = async (req, res, next) => {
  try {
    const rx = await Prescription.findById(req.params.id);
    if (!rx) return res.status(404).json({ message: 'Prescription not found' });
    if (rx.dispensed) return res.status(400).json({ message: 'Already dispensed' });

    for (const item of rx.medicines) {
      if (item.medicineId) {
        await Medicine.findByIdAndUpdate(item.medicineId, { $inc: { stock: -10 } });
      }
    }

    rx.dispensed = true;
    await rx.save();
    res.json({ prescription: rx });
  } catch (err) {
    next(err);
  }
};

exports.getLabTests = async (req, res, next) => {
  try {
    const query = {};
    if (req.user.role === 'patient') {
      if (!req.user.patientProfile) return res.json({ labTests: [] });
      query.patient = req.user.patientProfile;
    }
    const labTests = await LabTest.find(query)
      .populate('patient', 'name uhid age gender phone')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 });
    res.json({ labTests });
  } catch (err) {
    next(err);
  }
};

exports.createLabTest = async (req, res, next) => {
  try {
    const labTest = await LabTest.create(req.body);
    const populated = await LabTest.findById(labTest._id)
      .populate('patient', 'name uhid age gender phone')
      .populate('doctor', 'name specialization');
    res.status(201).json({ labTest: populated });
  } catch (err) {
    next(err);
  }
};

exports.updateLabTest = async (req, res, next) => {
  try {
    const update = { ...req.body };
    if (update.status === 'Completed' && !update.completedAt) {
      update.completedAt = new Date();
    }
    const labTest = await LabTest.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    })
      .populate('patient', 'name uhid age gender phone')
      .populate('doctor', 'name specialization');
    if (!labTest) return res.status(404).json({ message: 'Lab test order not found' });
    res.json({ labTest });
  } catch (err) {
    next(err);
  }
};

exports.getMedicines = async (req, res, next) => {
  try {
    const { search } = req.query;
    const query = search
      ? {
          $or: [
            { name: new RegExp(search.trim(), 'i') },
            { genericName: new RegExp(search.trim(), 'i') },
          ],
        }
      : {};
    const medicines = await Medicine.find(query).sort({ name: 1 });
    res.json({ medicines });
  } catch (err) {
    next(err);
  }
};

exports.createMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json({ medicine });
  } catch (err) {
    next(err);
  }
};

exports.restockMedicine = async (req, res, next) => {
  try {
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Enter a valid restock quantity' });
    }
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      { $inc: { stock: amount } },
      { new: true }
    );
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    res.json({ medicine });
  } catch (err) {
    next(err);
  }
};
