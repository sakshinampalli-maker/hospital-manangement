const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const Appointment = require('../models/Appointment');
const WardBed = require('../models/WardBed');
const Medicine = require('../models/Medicine');
const LabTest = require('../models/LabTest');
const Invoice = require('../models/Invoice');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const [
      totalPatients,
      totalDoctors,
      totalDepartments,
      todayAppointmentsCount,
      allAppointments,
      beds,
      medicines,
      pendingLabsCount,
      invoices,
    ] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments(),
      Department.countDocuments(),
      Appointment.countDocuments({ date: today, status: { $ne: 'Cancelled' } }),
      Appointment.find({ status: { $ne: 'Cancelled' } })
        .populate('patient', 'name uhid phone')
        .populate('doctor', 'name specialization')
        .populate('department', 'name code')
        .sort({ date: -1, createdAt: -1 })
        .limit(50),
      WardBed.find().populate('currentPatient', 'name uhid'),
      Medicine.find(),
      LabTest.countDocuments({ status: { $ne: 'Completed' } }),
      Invoice.find(),
    ]);

    const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;
    const availableBeds = beds.filter((b) => b.status === 'Available').length;
    const lowStockMedicines = medicines.filter((m) => m.stock <= m.minStock);

    const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
    const totalBilled = invoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
    const pendingDues = Math.max(0, totalBilled - totalRevenue);

    const deptCounts = {};
    allAppointments.forEach((apt) => {
      const deptName = apt.department?.name || 'General';
      deptCounts[deptName] = (deptCounts[deptName] || 0) + 1;
    });
    const appointmentsByDepartment = Object.entries(deptCounts).map(([name, count]) => ({
      name,
      count,
    }));

    const wardSummaryMap = {};
    beds.forEach((b) => {
      if (!wardSummaryMap[b.wardType]) {
        wardSummaryMap[b.wardType] = { wardType: b.wardType, total: 0, occupied: 0, available: 0 };
      }
      wardSummaryMap[b.wardType].total += 1;
      if (b.status === 'Occupied') wardSummaryMap[b.wardType].occupied += 1;
      if (b.status === 'Available') wardSummaryMap[b.wardType].available += 1;
    });

    const todayQueue = allAppointments
      .filter((a) => a.date === today)
      .slice(0, 8);

    res.json({
      kpis: {
        totalPatients,
        totalDoctors,
        totalDepartments,
        todayAppointmentsCount,
        totalBeds: beds.length,
        occupiedBeds,
        availableBeds,
        pendingLabsCount,
        lowStockCount: lowStockMedicines.length,
        totalRevenue,
        pendingDues,
      },
      appointmentsByDepartment,
      wardSummary: Object.values(wardSummaryMap),
      todayQueue,
      lowStockMedicines: lowStockMedicines.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
};
