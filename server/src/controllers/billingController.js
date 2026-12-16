const Invoice = require('../models/Invoice');

exports.getInvoices = async (req, res, next) => {
  try {
    const query = {};
    if (req.user.role === 'patient') {
      if (!req.user.patientProfile) return res.json({ invoices: [] });
      query.patient = req.user.patientProfile;
    }
    const invoices = await Invoice.find(query)
      .populate('patient', 'name uhid phone address insuranceProvider insuranceNumber')
      .sort({ createdAt: -1 });
    res.json({ invoices });
  } catch (err) {
    next(err);
  }
};

exports.createInvoice = async (req, res, next) => {
  try {
    const { patient, appointment, items = [], discount = 0, taxPercent = 0, paidAmount = 0, paymentMethod = 'Unpaid', notes = '' } = req.body;

    const normalizedItems = items.map((item) => {
      const qty = Number(item.qty) || 1;
      const unitPrice = Number(item.unitPrice) || 0;
      return {
        description: item.description,
        category: item.category || 'Other',
        qty,
        unitPrice,
        total: qty * unitPrice,
      };
    });

    const subtotal = normalizedItems.reduce((sum, i) => sum + i.total, 0);
    const disc = Number(discount) || 0;
    const taxable = Math.max(0, subtotal - disc);
    const taxPct = Number(taxPercent) || 0;
    const taxAmount = Math.round((taxable * taxPct) / 100);
    const grandTotal = Math.max(0, taxable + taxAmount);
    const paid = Math.min(grandTotal, Number(paidAmount) || 0);

    let status = 'Pending';
    if (paid >= grandTotal && grandTotal > 0) status = 'Paid';
    else if (paid > 0) status = 'Partial';

    const invoice = await Invoice.create({
      patient,
      appointment: appointment || null,
      items: normalizedItems,
      subtotal,
      discount: disc,
      taxPercent: taxPct,
      taxAmount,
      grandTotal,
      paidAmount: paid,
      status,
      paymentMethod: paid > 0 ? (paymentMethod === 'Unpaid' ? 'Cash' : paymentMethod) : 'Unpaid',
      paidAt: paid > 0 ? new Date() : null,
      notes,
    });

    const populated = await Invoice.findById(invoice._id).populate(
      'patient',
      'name uhid phone address insuranceProvider insuranceNumber'
    );
    res.status(201).json({ invoice: populated });
  } catch (err) {
    next(err);
  }
};

exports.recordPayment = async (req, res, next) => {
  try {
    const { amount, paymentMethod } = req.body;
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    const payAmt = Number(amount);
    if (!payAmt || payAmt <= 0) {
      return res.status(400).json({ message: 'Payment amount must be greater than zero' });
    }

    invoice.paidAmount = Math.min(invoice.grandTotal, invoice.paidAmount + payAmt);
    invoice.paymentMethod = paymentMethod || 'Cash';
    invoice.paidAt = new Date();
    invoice.status = invoice.paidAmount >= invoice.grandTotal ? 'Paid' : 'Partial';
    await invoice.save();

    const populated = await Invoice.findById(invoice._id).populate(
      'patient',
      'name uhid phone address insuranceProvider insuranceNumber'
    );
    res.json({ invoice: populated });
  } catch (err) {
    next(err);
  }
};
