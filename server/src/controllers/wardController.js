const WardBed = require('../models/WardBed');
const Invoice = require('../models/Invoice');

exports.getBeds = async (req, res, next) => {
  try {
    const beds = await WardBed.find()
      .populate('currentPatient', 'name uhid age gender phone bloodGroup')
      .populate('attendingDoctor', 'name specialization')
      .sort({ wardType: 1, bedNumber: 1 });
    res.json({ beds });
  } catch (err) {
    next(err);
  }
};

exports.createBed = async (req, res, next) => {
  try {
    const bed = await WardBed.create(req.body);
    res.status(201).json({ bed });
  } catch (err) {
    next(err);
  }
};

exports.admitPatient = async (req, res, next) => {
  try {
    const { patientId, doctorId, admissionDiagnosis } = req.body;
    const bed = await WardBed.findById(req.params.id);
    if (!bed) return res.status(404).json({ message: 'Bed not found' });
    if (bed.status !== 'Available') {
      return res.status(400).json({ message: 'Bed is currently not available for admission' });
    }

    bed.status = 'Occupied';
    bed.currentPatient = patientId;
    bed.attendingDoctor = doctorId || null;
    bed.admissionDiagnosis = admissionDiagnosis || '';
    bed.admittedAt = new Date();
    await bed.save();

    const populated = await WardBed.findById(bed._id)
      .populate('currentPatient', 'name uhid age gender phone bloodGroup')
      .populate('attendingDoctor', 'name specialization');

    res.json({ bed: populated });
  } catch (err) {
    next(err);
  }
};

exports.dischargePatient = async (req, res, next) => {
  try {
    const { generateBill = true } = req.body || {};
    const bed = await WardBed.findById(req.params.id).populate('currentPatient');
    if (!bed) return res.status(404).json({ message: 'Bed not found' });
    if (bed.status !== 'Occupied' || !bed.currentPatient) {
      return res.status(400).json({ message: 'No patient is currently admitted in this bed' });
    }

    const admittedAt = bed.admittedAt ? new Date(bed.admittedAt) : new Date();
    const diffMs = Math.max(1, Date.now() - admittedAt.getTime());
    const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    const stayTotal = days * bed.dailyCharge;

    let createdInvoice = null;
    if (generateBill) {
      createdInvoice = await Invoice.create({
        patient: bed.currentPatient._id,
        items: [
          {
            description: `${bed.wardName} (${bed.bedNumber}) — ${days} day(s) IPD stay`,
            category: 'Ward/Bed',
            qty: days,
            unitPrice: bed.dailyCharge,
            total: stayTotal,
          },
        ],
        subtotal: stayTotal,
        discount: 0,
        taxPercent: 0,
        taxAmount: 0,
        grandTotal: stayTotal,
        paidAmount: 0,
        status: 'Pending',
        paymentMethod: 'Unpaid',
        notes: `Auto-generated upon discharge from bed ${bed.bedNumber}.`,
      });
    }

    bed.status = 'Cleaning';
    bed.currentPatient = null;
    bed.attendingDoctor = null;
    bed.admissionDiagnosis = '';
    bed.admittedAt = null;
    await bed.save();

    res.json({ bed, invoice: createdInvoice, days });
  } catch (err) {
    next(err);
  }
};

exports.updateBedStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const bed = await WardBed.findById(req.params.id);
    if (!bed) return res.status(404).json({ message: 'Bed not found' });
    if (bed.status === 'Occupied' && status !== 'Occupied') {
      return res.status(400).json({ message: 'Discharge the patient before changing bed status' });
    }
    bed.status = status;
    await bed.save();
    res.json({ bed });
  } catch (err) {
    next(err);
  }
};
