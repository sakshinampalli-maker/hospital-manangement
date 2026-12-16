const User = require('../models/User');
const Department = require('../models/Department');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const WardBed = require('../models/WardBed');
const Medicine = require('../models/Medicine');
const Prescription = require('../models/Prescription');
const LabTest = require('../models/LabTest');
const Invoice = require('../models/Invoice');

const todayStr = () => new Date().toISOString().split('T')[0];

const seedDatabase = async ({ force = false } = {}) => {
  const userCount = await User.countDocuments();
  if (userCount > 0 && !force) {
    return false;
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Department.deleteMany({}),
      Doctor.deleteMany({}),
      Patient.deleteMany({}),
      Appointment.deleteMany({}),
      WardBed.deleteMany({}),
      Medicine.deleteMany({}),
      Prescription.deleteMany({}),
      LabTest.deleteMany({}),
      Invoice.deleteMany({}),
    ]);
  }

  const departments = await Department.insertMany([
    {
      name: 'Cardiology',
      code: 'CARD',
      description: 'Comprehensive heart care, ECG, echocardiography & interventional cardiology.',
      floor: '2nd Floor, Wing A',
      headDoctorName: 'Dr. Arvind Mehta',
      icon: 'HeartPulse',
    },
    {
      name: 'Neurology',
      code: 'NEUR',
      description: 'Brain, spine, stroke unit & specialized neuro-diagnostics.',
      floor: '3rd Floor, Wing B',
      headDoctorName: 'Dr. Priya Nair',
      icon: 'Brain',
    },
    {
      name: 'Orthopedics',
      code: 'ORTH',
      description: 'Joint replacement, sports injury, trauma & physiotherapy care.',
      floor: '1st Floor, Wing A',
      headDoctorName: 'Dr. Vikram Rao',
      icon: 'Bone',
    },
    {
      name: 'Pediatrics',
      code: 'PEDI',
      description: 'Child health, neonatal ICU, immunizations & growth clinic.',
      floor: '1st Floor, Wing C',
      headDoctorName: 'Dr. Sneha Kulkarni',
      icon: 'Baby',
    },
    {
      name: 'General Medicine',
      code: 'GENM',
      description: 'Primary care, internal medicine, diabetes & preventive checkups.',
      floor: 'Ground Floor, OPD Block',
      headDoctorName: 'Dr. Rajesh Sharma',
      icon: 'Stethoscope',
    },
    {
      name: 'Dermatology',
      code: 'DERM',
      description: 'Clinical dermatology, skin allergy & laser aesthetics.',
      floor: '2nd Floor, Wing C',
      headDoctorName: 'Dr. Ananya Sen',
      icon: 'Sparkles',
    },
  ]);

  const deptByCode = Object.fromEntries(departments.map((d) => [d.code, d]));

  const doctors = await Doctor.insertMany([
    {
      name: 'Dr. Arvind Mehta',
      email: 'doctor@arogyacare.in',
      phone: '+91 98201 11223',
      department: deptByCode.CARD._id,
      specialization: 'Senior Interventional Cardiologist',
      qualification: 'MD, DM (Cardiology)',
      experienceYears: 16,
      consultationFee: 1000,
      status: 'Available',
    },
    {
      name: 'Dr. Priya Nair',
      email: 'priya.nair@arogyacare.in',
      phone: '+91 98201 22334',
      department: deptByCode.NEUR._id,
      specialization: 'Consultant Neurologist',
      qualification: 'MD, DM (Neurology)',
      experienceYears: 12,
      consultationFee: 900,
      status: 'Available',
    },
    {
      name: 'Dr. Vikram Rao',
      email: 'vikram.rao@arogyacare.in',
      phone: '+91 98201 33445',
      department: deptByCode.ORTH._id,
      specialization: 'Orthopedic & Joint Surgeon',
      qualification: 'MS (Ortho), Fellowship Joint Replacement',
      experienceYears: 14,
      consultationFee: 850,
      status: 'In Surgery',
    },
    {
      name: 'Dr. Sneha Kulkarni',
      email: 'sneha.kulkarni@arogyacare.in',
      phone: '+91 98201 44556',
      department: deptByCode.PEDI._id,
      specialization: 'Senior Pediatrician',
      qualification: 'MD (Pediatrics), FIAP',
      experienceYears: 11,
      consultationFee: 700,
      status: 'Available',
    },
    {
      name: 'Dr. Rajesh Sharma',
      email: 'rajesh.sharma@arogyacare.in',
      phone: '+91 98201 55667',
      department: deptByCode.GENM._id,
      specialization: 'Internal Medicine Physician',
      qualification: 'MBBS, MD (General Medicine)',
      experienceYears: 18,
      consultationFee: 600,
      status: 'Available',
    },
    {
      name: 'Dr. Ananya Sen',
      email: 'ananya.sen@arogyacare.in',
      phone: '+91 98201 66778',
      department: deptByCode.DERM._id,
      specialization: 'Consultant Dermatologist',
      qualification: 'MD (Dermatology)',
      experienceYears: 8,
      consultationFee: 650,
      status: 'Available',
    },
  ]);

  const patients = await Patient.create([
    {
      uhid: 'UHID-10001',
      name: 'Rohan Deshmukh',
      age: 46,
      gender: 'Male',
      bloodGroup: 'B+',
      phone: '+91 98765 43210',
      email: 'patient@arogyacare.in',
      address: '402 Emerald Heights, Baner, Pune',
      allergies: 'Penicillin',
      chronicConditions: 'Hypertension (Stage 1)',
      emergencyContactName: 'Meera Deshmukh',
      emergencyContactPhone: '+91 98765 43211',
      insuranceProvider: 'Star Health',
      insuranceNumber: 'SH-908211',
    },
    {
      uhid: 'UHID-10002',
      name: 'Kavita Iyer',
      age: 34,
      gender: 'Female',
      bloodGroup: 'O+',
      phone: '+91 98111 22334',
      email: 'kavita.iyer@example.com',
      address: '14 Palm Grove, Indiranagar, Bengaluru',
      allergies: 'None reported',
      chronicConditions: 'Migraine',
      emergencyContactName: 'Suresh Iyer',
      emergencyContactPhone: '+91 98111 22335',
      insuranceProvider: 'HDFC Ergo',
      insuranceNumber: 'HE-445120',
    },
    {
      uhid: 'UHID-10003',
      name: 'Aarav Patel',
      age: 9,
      gender: 'Male',
      bloodGroup: 'A+',
      phone: '+91 97234 55661',
      email: 'patel.family@example.com',
      address: '22 Satellite Park, Ahmedabad',
      allergies: 'Dust, Peanuts',
      chronicConditions: 'Mild Childhood Asthma',
      emergencyContactName: 'Neha Patel',
      emergencyContactPhone: '+91 97234 55662',
      insuranceProvider: 'Self-Pay',
    },
    {
      uhid: 'UHID-10004',
      name: 'Sunita Verma',
      age: 62,
      gender: 'Female',
      bloodGroup: 'AB+',
      phone: '+91 99100 88776',
      email: 'sunita.verma@example.com',
      address: 'B-18 Civil Lines, Jaipur',
      allergies: 'Sulfa drugs',
      chronicConditions: 'Type 2 Diabetes, Osteoarthritis',
      emergencyContactName: 'Amit Verma',
      emergencyContactPhone: '+91 99100 88777',
      insuranceProvider: 'ICICI Lombard',
      insuranceNumber: 'IL-771234',
    },
    {
      uhid: 'UHID-10005',
      name: 'Farhan Qureshi',
      age: 29,
      gender: 'Male',
      bloodGroup: 'O-',
      phone: '+91 96543 11220',
      email: 'farhan.q@example.com',
      address: '91 Jubilee Hills, Hyderabad',
      allergies: 'None reported',
      chronicConditions: 'None',
      emergencyContactName: 'Zoya Qureshi',
      emergencyContactPhone: '+91 96543 11221',
      insuranceProvider: 'Niva Bupa',
      insuranceNumber: 'NB-332198',
    },
  ]);

  const adminUser = await User.create({
    name: 'Dr. Sanjay Kapoor (Admin)',
    email: 'admin@arogyacare.in',
    password: 'password123',
    role: 'admin',
    phone: '+91 98000 00001',
  });

  const doctorUser = await User.create({
    name: 'Dr. Arvind Mehta',
    email: 'doctor@arogyacare.in',
    password: 'password123',
    role: 'doctor',
    phone: '+91 98201 11223',
    doctorProfile: doctors[0]._id,
  });
  doctors[0].user = doctorUser._id;
  await doctors[0].save();

  await User.create({
    name: 'Pooja Deshpande (Front Desk)',
    email: 'reception@arogyacare.in',
    password: 'password123',
    role: 'receptionist',
    phone: '+91 98000 00003',
  });

  const patientUser = await User.create({
    name: 'Rohan Deshmukh',
    email: 'patient@arogyacare.in',
    password: 'password123',
    role: 'patient',
    phone: '+91 98765 43210',
    patientProfile: patients[0]._id,
  });
  patients[0].user = patientUser._id;
  await patients[0].save();

  const yesterday = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
  await WardBed.insertMany([
    {
      bedNumber: 'ICU-01',
      wardName: 'Critical Care ICU',
      wardType: 'ICU',
      dailyCharge: 6500,
      status: 'Occupied',
      currentPatient: patients[3]._id,
      attendingDoctor: doctors[0]._id,
      admissionDiagnosis: 'Post-op cardiac monitoring & glycemic control',
      admittedAt: yesterday,
    },
    { bedNumber: 'ICU-02', wardName: 'Critical Care ICU', wardType: 'ICU', dailyCharge: 6500, status: 'Available' },
    { bedNumber: 'ICU-03', wardName: 'Critical Care ICU', wardType: 'ICU', dailyCharge: 6500, status: 'Cleaning' },
    { bedNumber: 'PVT-101', wardName: 'Deluxe Private Wing', wardType: 'Private', dailyCharge: 4200, status: 'Available' },
    {
      bedNumber: 'PVT-102',
      wardName: 'Deluxe Private Wing',
      wardType: 'Private',
      dailyCharge: 4200,
      status: 'Occupied',
      currentPatient: patients[4]._id,
      attendingDoctor: doctors[2]._id,
      admissionDiagnosis: 'ACL arthroscopic ligament repair recovery',
      admittedAt: yesterday,
    },
    { bedNumber: 'PVT-103', wardName: 'Deluxe Private Wing', wardType: 'Private', dailyCharge: 4200, status: 'Available' },
    { bedNumber: 'SEMI-201', wardName: 'Semi-Private Block', wardType: 'Semi-Private', dailyCharge: 2400, status: 'Available' },
    { bedNumber: 'SEMI-202', wardName: 'Semi-Private Block', wardType: 'Semi-Private', dailyCharge: 2400, status: 'Available' },
    { bedNumber: 'GEN-301', wardName: 'General Ward A', wardType: 'General', dailyCharge: 1200, status: 'Available' },
    { bedNumber: 'GEN-302', wardName: 'General Ward A', wardType: 'General', dailyCharge: 1200, status: 'Available' },
    { bedNumber: 'GEN-303', wardName: 'General Ward A', wardType: 'General', dailyCharge: 1200, status: 'Cleaning' },
    { bedNumber: 'MAT-401', wardName: 'Maternity & Pediatric Suite', wardType: 'Maternity', dailyCharge: 3500, status: 'Available' },
  ]);

  const medicines = await Medicine.insertMany([
    {
      name: 'Amlodipine 5mg',
      genericName: 'Amlodipine Besylate',
      category: 'Tablet',
      batchNumber: 'AM-2026A',
      expiryDate: '2028-04-30',
      stock: 240,
      minStock: 40,
      unitPrice: 8,
      manufacturer: 'Cipla Ltd',
    },
    {
      name: 'Atorvastatin 20mg',
      genericName: 'Atorvastatin Calcium',
      category: 'Tablet',
      batchNumber: 'AT-8821',
      expiryDate: '2027-11-15',
      stock: 180,
      minStock: 35,
      unitPrice: 14,
      manufacturer: 'Sun Pharma',
    },
    {
      name: 'Paracetamol 650mg',
      genericName: 'Acetaminophen',
      category: 'Tablet',
      batchNumber: 'PC-9102',
      expiryDate: '2028-08-20',
      stock: 420,
      minStock: 60,
      unitPrice: 4,
      manufacturer: 'GSK',
    },
    {
      name: 'Amoxicillin + Clavulanate 625mg',
      genericName: 'Co-amoxiclav',
      category: 'Tablet',
      batchNumber: 'AC-5519',
      expiryDate: '2027-06-30',
      stock: 18,
      minStock: 30,
      unitPrice: 28,
      manufacturer: 'Abbott',
    },
    {
      name: 'Pantoprazole 40mg',
      genericName: 'Pantoprazole Sodium',
      category: 'Capsule',
      batchNumber: 'PN-4401',
      expiryDate: '2028-01-31',
      stock: 160,
      minStock: 30,
      unitPrice: 11,
      manufacturer: 'Alkem',
    },
    {
      name: 'Salbutamol Inhaler 100mcg',
      genericName: 'Albuterol Sulfate',
      category: 'Inhaler',
      batchNumber: 'SB-3091',
      expiryDate: '2027-09-10',
      stock: 12,
      minStock: 20,
      unitPrice: 165,
      manufacturer: 'Cipla Ltd',
    },
    {
      name: 'Ceftriaxone 1g IV',
      genericName: 'Ceftriaxone Sodium',
      category: 'Injection',
      batchNumber: 'CF-1102',
      expiryDate: '2027-05-18',
      stock: 55,
      minStock: 20,
      unitPrice: 95,
      manufacturer: 'Lupin',
    },
  ]);

  const today = todayStr();
  const appointments = await Appointment.create([
    {
      appointmentCode: 'APT-1001',
      patient: patients[0]._id,
      doctor: doctors[0]._id,
      department: deptByCode.CARD._id,
      date: today,
      timeSlot: '09:30 AM',
      type: 'Follow-up',
      reason: 'Routine blood pressure & ECG review',
      status: 'Checked-In',
      vitals: { bp: '134/86 mmHg', temperature: '98.4 °F', pulse: '76 bpm', spo2: '98%', weight: '74 kg' },
      notes: 'Patient reports occasional mild morning headache.',
    },
    {
      appointmentCode: 'APT-1002',
      patient: patients[1]._id,
      doctor: doctors[1]._id,
      department: deptByCode.NEUR._id,
      date: today,
      timeSlot: '10:30 AM',
      type: 'OPD',
      reason: 'Recurring unilateral migraine episodes',
      status: 'In Consultation',
      vitals: { bp: '118/76 mmHg', temperature: '98.6 °F', pulse: '72 bpm', spo2: '99%', weight: '59 kg' },
    },
    {
      appointmentCode: 'APT-1003',
      patient: patients[2]._id,
      doctor: doctors[3]._id,
      department: deptByCode.PEDI._id,
      date: today,
      timeSlot: '11:30 AM',
      type: 'OPD',
      reason: 'Seasonal wheezing & cough checkup',
      status: 'Scheduled',
    },
    {
      appointmentCode: 'APT-1004',
      patient: patients[0]._id,
      doctor: doctors[4]._id,
      department: deptByCode.GENM._id,
      date: '2026-12-10',
      timeSlot: '04:00 PM',
      type: 'OPD',
      reason: 'Annual preventive health screening',
      status: 'Completed',
      vitals: { bp: '132/84 mmHg', temperature: '98.2 °F', pulse: '74 bpm', spo2: '99%', weight: '74 kg' },
      notes: 'Advised lipid profile & fasting glucose.',
    },
  ]);

  const rx1 = await Prescription.create({
    rxCode: 'RX-5001',
    appointment: appointments[3]._id,
    patient: patients[0]._id,
    doctor: doctors[0]._id,
    symptoms: 'Mild exertional fatigue, borderline elevated BP',
    diagnosis: 'Essential Hypertension (Controlled)',
    medicines: [
      {
        medicineId: medicines[0]._id,
        name: 'Amlodipine 5mg',
        dosage: '1 tab',
        frequency: 'Once daily (Morning)',
        duration: '30 days',
        instructions: 'After breakfast',
      },
      {
        medicineId: medicines[1]._id,
        name: 'Atorvastatin 20mg',
        dosage: '1 tab',
        frequency: 'Once daily (Night)',
        duration: '30 days',
        instructions: 'At bedtime',
      },
    ],
    labTestsOrdered: ['Lipid Profile', 'HbA1c'],
    advice: 'Low-sodium diet, 30 min brisk walk daily, monitor BP twice weekly.',
    followUpDate: '2027-01-10',
    dispensed: true,
  });

  await LabTest.create([
    {
      orderCode: 'LAB-2001',
      patient: patients[0]._id,
      doctor: doctors[0]._id,
      prescription: rx1._id,
      testName: 'Lipid Profile (Total Cholesterol / LDL / HDL)',
      category: 'Biochemistry',
      normalRange: 'Total < 200 mg/dL, LDL < 100 mg/dL',
      resultValue: 'Total: 188, LDL: 96, HDL: 48',
      unit: 'mg/dL',
      remarks: 'Within desirable target range on statin therapy.',
      status: 'Completed',
      price: 850,
      completedAt: new Date(),
    },
    {
      orderCode: 'LAB-2002',
      patient: patients[0]._id,
      doctor: doctors[0]._id,
      prescription: rx1._id,
      testName: 'HbA1c (Glycated Hemoglobin)',
      category: 'Biochemistry',
      normalRange: '4.0 - 5.6 %',
      resultValue: '',
      unit: '%',
      status: 'Sample Collected',
      price: 600,
    },
    {
      orderCode: 'LAB-2003',
      patient: patients[3]._id,
      doctor: doctors[0]._id,
      testName: 'Complete Blood Count (CBC)',
      category: 'Hematology',
      normalRange: 'Hb 12-15 g/dL, WBC 4000-11000',
      status: 'Pending',
      price: 450,
    },
  ]);

  await Invoice.create([
    {
      invoiceNumber: 'INV-8001',
      patient: patients[0]._id,
      appointment: appointments[3]._id,
      items: [
        { description: 'Cardiology Consultation - Dr. Arvind Mehta', category: 'Consultation', qty: 1, unitPrice: 1000, total: 1000 },
        { description: 'Lipid Profile Biochemistry Panel', category: 'Lab Test', qty: 1, unitPrice: 850, total: 850 },
        { description: 'Amlodipine 5mg (30 tabs) + Atorvastatin 20mg (30 tabs)', category: 'Pharmacy', qty: 1, unitPrice: 660, total: 660 },
      ],
      subtotal: 2510,
      discount: 110,
      taxPercent: 0,
      taxAmount: 0,
      grandTotal: 2400,
      paidAmount: 2400,
      status: 'Paid',
      paymentMethod: 'UPI',
      paidAt: new Date(),
      notes: 'Settled at front desk.',
    },
    {
      invoiceNumber: 'INV-8002',
      patient: patients[3]._id,
      items: [
        { description: 'Critical Care ICU Admission Deposit (2 Days)', category: 'Ward/Bed', qty: 2, unitPrice: 6500, total: 13000 },
        { description: 'Complete Blood Count (CBC)', category: 'Lab Test', qty: 1, unitPrice: 450, total: 450 },
      ],
      subtotal: 13450,
      discount: 0,
      taxPercent: 0,
      taxAmount: 0,
      grandTotal: 13450,
      paidAmount: 5000,
      status: 'Partial',
      paymentMethod: 'Insurance',
      notes: 'Insurance pre-authorization submitted (ICICI Lombard).',
    },
  ]);

  console.log('Seeded ArogyaCare HMS database with demo records. Admin ID:', adminUser._id);
  return true;
};

module.exports = seedDatabase;
