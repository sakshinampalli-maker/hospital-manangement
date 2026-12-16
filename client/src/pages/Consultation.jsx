import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Printer, ClipboardPlus } from 'lucide-react';
import api from '../api/axios';
import PrintModal from '../components/PrintModal';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

const COMMON_LABS = [
  'Complete Blood Count (CBC)',
  'Lipid Profile',
  'HbA1c',
  'Liver Function Test (LFT)',
  'Kidney Function Test (KFT)',
  'ECG (12-Lead)',
  'Chest X-Ray',
  'Thyroid Profile (T3/T4/TSH)',
];

export default function Consultation() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [printRx, setPrintRx] = useState(null);

  const [form, setForm] = useState({
    appointmentId: '',
    patientId: '',
    doctorId: '',
    symptoms: '',
    diagnosis: '',
    advice: '',
    followUpDate: '',
    bp: '120/80 mmHg',
    temperature: '98.6 °F',
    pulse: '74 bpm',
    spo2: '98%',
  });

  const [rxMeds, setRxMeds] = useState([
    { medicineId: '', name: '', dosage: '1 tab', frequency: 'Twice daily', duration: '5 days', instructions: 'After food' },
  ]);
  const [selectedLabs, setSelectedLabs] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const [aptRes, patRes, docRes, medRes, rxRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/patients'),
        api.get('/doctors'),
        api.get('/clinical/medicines'),
        api.get('/clinical/prescriptions'),
      ]);
      setAppointments((aptRes.data.appointments || []).filter((a) => a.status !== 'Completed' && a.status !== 'Cancelled'));
      setPatients(patRes.data.patients || []);
      const docList = docRes.data.doctors || [];
      setDoctors(docList);
      setMedicines(medRes.data.medicines || []);
      setPrescriptions(rxRes.data.prescriptions || []);

      const defaultDocId = user?.doctorProfile?._id || user?.doctorProfile || docList[0]?._id || '';
      setForm((prev) => ({ ...prev, doctorId: prev.doctorId || defaultDocId }));
    } catch {
      showToast('Failed to load consultation workspace', 'error');
    }
  }, [showToast, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectAppointment = (aptId) => {
    const apt = appointments.find((a) => a._id === aptId);
    if (!apt) {
      setForm((p) => ({ ...p, appointmentId: '' }));
      return;
    }
    setForm((p) => ({
      ...p,
      appointmentId: apt._id,
      patientId: apt.patient?._id || '',
      doctorId: apt.doctor?._id || p.doctorId,
      symptoms: apt.reason || '',
      bp: apt.vitals?.bp || p.bp,
      temperature: apt.vitals?.temperature || p.temperature,
      pulse: apt.vitals?.pulse || p.pulse,
      spo2: apt.vitals?.spo2 || p.spo2,
    }));
  };

  const updateMedRow = (idx, field, val) => {
    setRxMeds((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (field === 'medicineId') {
          const found = medicines.find((m) => m._id === val);
          return { ...row, medicineId: val, name: found ? found.name : row.name };
        }
        return { ...row, [field]: val };
      })
    );
  };

  const toggleLab = (labName) => {
    setSelectedLabs((prev) =>
      prev.includes(labName) ? prev.filter((l) => l !== labName) : [...prev, labName]
    );
  };

  const handleSavePrescription = async (e) => {
    e.preventDefault();
    const validMeds = rxMeds.filter((m) => m.name.trim());
    try {
      const res = await api.post('/clinical/prescriptions', {
        appointmentId: form.appointmentId || null,
        patientId: form.patientId,
        doctorId: form.doctorId,
        symptoms: form.symptoms,
        diagnosis: form.diagnosis,
        medicines: validMeds,
        labTestsOrdered: selectedLabs,
        advice: form.advice,
        followUpDate: form.followUpDate,
        vitals: {
          bp: form.bp,
          temperature: form.temperature,
          pulse: form.pulse,
          spo2: form.spo2,
        },
      });
      showToast('E-Prescription saved & lab orders created!', 'success');
      setPrintRx(res.data.prescription);
      setForm((p) => ({ ...p, appointmentId: '', symptoms: '', diagnosis: '', advice: '', followUpDate: '' }));
      setSelectedLabs([]);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save prescription', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Consultation & E-Prescription</h1>
          <p className="page-subtitle">Record clinical diagnosis, prescribe pharmacy meds & order lab tests in one click</p>
        </div>
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title flex items-center gap-2">
              <ClipboardPlus size={17} /> New Consultation / Rx
            </h3>
          </div>
          <div className="card-body">
            <form onSubmit={handleSavePrescription} className="flex-col gap-3">
              <div className="form-grid">
                <div className="form-group full">
                  <label className="form-label">Link Active OPD Appointment (Optional)</label>
                  <select
                    className="form-control"
                    value={form.appointmentId}
                    onChange={(e) => handleSelectAppointment(e.target.value)}
                  >
                    <option value="">-- Select from active queue or pick patient manually --</option>
                    {appointments.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.appointmentCode} — {a.patient?.name} ({a.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Patient *</label>
                  <select
                    className="form-control"
                    required
                    value={form.patientId}
                    onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                  >
                    <option value="">Choose patient...</option>
                    {patients.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.uhid})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Consulting Doctor *</label>
                  <select
                    className="form-control"
                    required
                    value={form.doctorId}
                    onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                  >
                    <option value="">Choose doctor...</option>
                    {doctors.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                <div className="form-group">
                  <label className="form-label">BP</label>
                  <input className="form-control" value={form.bp} onChange={(e) => setForm({ ...form, bp: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Temp</label>
                  <input className="form-control" value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Pulse</label>
                  <input className="form-control" value={form.pulse} onChange={(e) => setForm({ ...form, pulse: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">SpO2</label>
                  <input className="form-control" value={form.spo2} onChange={(e) => setForm({ ...form, spo2: e.target.value })} />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Symptoms / History</label>
                  <input
                    className="form-control"
                    value={form.symptoms}
                    onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Clinical Diagnosis *</label>
                  <input
                    className="form-control"
                    required
                    placeholder="e.g. Acute Viral Pharyngitis"
                    value={form.diagnosis}
                    onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="form-label">Prescribed Medications</label>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setRxMeds((p) => [
                        ...p,
                        { medicineId: '', name: '', dosage: '1 tab', frequency: 'Once daily', duration: '5 days', instructions: 'After food' },
                      ])
                    }
                  >
                    <Plus size={14} /> Add Medicine
                  </button>
                </div>
                {rxMeds.map((row, idx) => (
                  <div key={idx} className="flex gap-2 mb-2 items-center flex-wrap">
                    <select
                      className="form-control"
                      style={{ flex: 2, minWidth: 150 }}
                      value={row.medicineId}
                      onChange={(e) => updateMedRow(idx, 'medicineId', e.target.value)}
                    >
                      <option value="">Select from pharmacy...</option>
                      {medicines.map((m) => (
                        <option key={m._id} value={m._id}>
                          {m.name} ({m.stock} in stock)
                        </option>
                      ))}
                    </select>
                    <input
                      className="form-control"
                      style={{ flex: 1, minWidth: 85 }}
                      placeholder="Dosage"
                      value={row.dosage}
                      onChange={(e) => updateMedRow(idx, 'dosage', e.target.value)}
                    />
                    <input
                      className="form-control"
                      style={{ flex: 1.2, minWidth: 100 }}
                      placeholder="Frequency"
                      value={row.frequency}
                      onChange={(e) => updateMedRow(idx, 'frequency', e.target.value)}
                    />
                    <input
                      className="form-control"
                      style={{ flex: 1, minWidth: 85 }}
                      placeholder="Duration"
                      value={row.duration}
                      onChange={(e) => updateMedRow(idx, 'duration', e.target.value)}
                    />
                    {rxMeds.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setRxMeds((p) => p.filter((_, i) => i !== idx))}
                      >
                        <Trash2 size={15} color="#b91c1c" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label className="form-label mb-1" style={{ display: 'block' }}>
                  Order Diagnostic Lab Tests (Auto-creates Lab Orders)
                </label>
                <div className="flex flex-wrap gap-2">
                  {COMMON_LABS.map((lab) => {
                    const active = selectedLabs.includes(lab);
                    return (
                      <button
                        key={lab}
                        type="button"
                        className={`btn btn-sm ${active ? 'btn-secondary' : 'btn-outline'}`}
                        onClick={() => toggleLab(lab)}
                      >
                        {lab}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Doctor&apos;s Advice / Diet</label>
                  <input
                    className="form-control"
                    value={form.advice}
                    onChange={(e) => setForm({ ...form, advice: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Follow-up Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.followUpDate}
                    onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg mt-2">
                Save E-Prescription & Complete Visit
              </button>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent E-Prescriptions ({prescriptions.length})</h3>
          </div>
          <div className="card-body flex-col gap-3">
            {prescriptions.map((rx) => (
              <div key={rx._id} className="card card-body" style={{ background: '#f8fafc' }}>
                <div className="flex justify-between items-center">
                  <div>
                    <span className="badge badge-teal">{rx.rxCode}</span>{' '}
                    <strong>{rx.patient?.name}</strong>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => setPrintRx(rx)}>
                    <Printer size={14} /> Print Rx
                  </button>
                </div>
                <div className="text-sm font-semibold mt-2">Dx: {rx.diagnosis}</div>
                <div className="text-xs text-muted">
                  {rx.doctor?.name} • {rx.medicines.length} medicine(s)
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <PrintModal
        isOpen={Boolean(printRx)}
        onClose={() => setPrintRx(null)}
        title={`Prescription ${printRx?.rxCode || ''}`}
      >
        {printRx && (
          <div>
            <div className="flex justify-between mb-3">
              <div>
                <div><strong>Patient:</strong> {printRx.patient?.name} ({printRx.patient?.uhid})</div>
                <div className="text-sm text-muted">
                  Age/Gender: {printRx.patient?.age} / {printRx.patient?.gender}
                </div>
              </div>
              <div className="text-right">
                <div><strong>Rx No:</strong> {printRx.rxCode}</div>
                <div className="text-sm text-muted">
                  Consultant: {printRx.doctor?.name} ({printRx.doctor?.qualification})
                </div>
              </div>
            </div>
            <div className="mb-3">
              <strong>Diagnosis:</strong> {printRx.diagnosis}
            </div>
            <table className="table mb-3">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                </tr>
              </thead>
              <tbody>
                {printRx.medicines.map((m, i) => (
                  <tr key={i}>
                    <td className="font-semibold">{m.name}</td>
                    <td>{m.dosage}</td>
                    <td>{m.frequency}</td>
                    <td>{m.duration}</td>
                    <td>{m.instructions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {printRx.labTestsOrdered?.length > 0 && (
              <div className="mb-2 text-sm">
                <strong>Investigations Ordered:</strong> {printRx.labTestsOrdered.join(', ')}
              </div>
            )}
            {printRx.advice && (
              <div className="text-sm">
                <strong>Advice:</strong> {printRx.advice}
              </div>
            )}
          </div>
        )}
      </PrintModal>
    </div>
  );
}
