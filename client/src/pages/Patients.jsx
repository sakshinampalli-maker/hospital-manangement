import React, { useCallback, useEffect, useState } from 'react';
import { Search, UserPlus, FileText, Pencil } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

const emptyPatient = {
  name: '',
  age: '',
  gender: 'Male',
  bloodGroup: 'O+',
  phone: '',
  email: '',
  address: '',
  allergies: 'None reported',
  chronicConditions: 'None',
  emergencyContactName: '',
  emergencyContactPhone: '',
  insuranceProvider: 'Self-Pay',
  insuranceNumber: '',
};

export default function Patients() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyPatient);

  const [emrData, setEmrData] = useState(null);
  const [emrOpen, setEmrOpen] = useState(false);

  const fetchPatients = useCallback(async (q = '') => {
    setLoading(true);
    try {
      const res = await api.get('/patients', { params: q ? { search: q } : {} });
      setPatients(res.data.patients || []);
    } catch {
      showToast('Failed to fetch patients', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyPatient);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name || '',
      age: p.age || '',
      gender: p.gender || 'Male',
      bloodGroup: p.bloodGroup || 'Unknown',
      phone: p.phone || '',
      email: p.email || '',
      address: p.address || '',
      allergies: p.allergies || 'None reported',
      chronicConditions: p.chronicConditions || 'None',
      emergencyContactName: p.emergencyContactName || '',
      emergencyContactPhone: p.emergencyContactPhone || '',
      insuranceProvider: p.insuranceProvider || 'Self-Pay',
      insuranceNumber: p.insuranceNumber || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/patients/${editingId}`, form);
        showToast('Patient record updated', 'success');
      } else {
        await api.post('/patients', form);
        showToast('New patient registered with UHID', 'success');
      }
      setModalOpen(false);
      fetchPatients(search);
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed', 'error');
    }
  };

  const openEMR = async (patientId) => {
    try {
      const res = await api.get(`/patients/${patientId}/emr`);
      setEmrData(res.data);
      setEmrOpen(true);
    } catch {
      showToast('Could not load patient EMR', 'error');
    }
  };

  const canModify = ['admin', 'receptionist'].includes(user?.role);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Patients & Electronic Medical Records (EMR)</h1>
          <p className="page-subtitle">Manage UHID registrations, demographics, allergies & clinical history</p>
        </div>
        {canModify && (
          <button className="btn btn-primary" onClick={openCreate}>
            <UserPlus size={16} /> Register Patient
          </button>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <form
            className="flex gap-2 items-center"
            onSubmit={(e) => {
              e.preventDefault();
              fetchPatients(search);
            }}
          >
            <div style={{ position: 'relative', width: 290 }}>
              <Search
                size={15}
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
              />
              <input
                className="form-control"
                style={{ paddingLeft: 32 }}
                placeholder="Search by UHID, name, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-outline btn-sm" type="submit">
              Search
            </button>
          </form>
          <span className="text-sm text-muted">{patients.length} patient(s)</span>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>UHID</th>
                <th>Patient</th>
                <th>Age / Gender</th>
                <th>Blood Group</th>
                <th>Phone</th>
                <th>Allergies</th>
                <th>Insurance</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8}>Loading patients...</td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-muted">
                    No matching patient records found.
                  </td>
                </tr>
              ) : (
                patients.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <span className="badge badge-teal">{p.uhid}</span>
                    </td>
                    <td>
                      <div className="font-semibold">{p.name}</div>
                      <div className="text-xs text-light">{p.email || '—'}</div>
                    </td>
                    <td>
                      {p.age} yrs / {p.gender}
                    </td>
                    <td>
                      <span className="badge badge-red">{p.bloodGroup}</span>
                    </td>
                    <td>{p.phone}</td>
                    <td className="text-sm">{p.allergies}</td>
                    <td className="text-sm">{p.insuranceProvider}</td>
                    <td className="text-right">
                      <div className="flex justify-end gap-2">
                        <button className="btn btn-outline btn-sm" onClick={() => openEMR(p._id)}>
                          <FileText size={14} /> EMR
                        </button>
                        {canModify && (
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>
                            <Pencil size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Patient Details' : 'Register New Patient'}
        large
      >
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              className="form-control"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <input
              className="form-control"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Age *</label>
            <input
              type="number"
              className="form-control"
              required
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Gender *</label>
            <select
              className="form-control"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Blood Group</label>
            <select
              className="form-control"
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((bg) => (
                <option key={bg}>{bg}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Residential Address</label>
            <input
              className="form-control"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Known Allergies</label>
            <input
              className="form-control"
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Chronic Conditions</label>
            <input
              className="form-control"
              value={form.chronicConditions}
              onChange={(e) => setForm({ ...form, chronicConditions: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Insurance Provider</label>
            <input
              className="form-control"
              value={form.insuranceProvider}
              onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Policy Number</label>
            <input
              className="form-control"
              value={form.insuranceNumber}
              onChange={(e) => setForm({ ...form, insuranceNumber: e.target.value })}
            />
          </div>
          <div className="form-group full flex justify-end gap-2 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Register Patient'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={emrOpen}
        onClose={() => setEmrOpen(false)}
        title={emrData ? `EMR Summary — ${emrData.patient.name} (${emrData.patient.uhid})` : 'EMR'}
        large
      >
        {emrData && (
          <div className="flex-col gap-4">
            <div className="card card-body" style={{ background: '#f8fafc' }}>
              <div className="form-grid-3 text-sm">
                <div><strong>Age/Gender:</strong> {emrData.patient.age} / {emrData.patient.gender}</div>
                <div><strong>Blood Group:</strong> {emrData.patient.bloodGroup}</div>
                <div><strong>Phone:</strong> {emrData.patient.phone}</div>
                <div><strong>Allergies:</strong> {emrData.patient.allergies}</div>
                <div><strong>Chronic:</strong> {emrData.patient.chronicConditions}</div>
                <div><strong>Insurance:</strong> {emrData.patient.insuranceProvider}</div>
              </div>
              {emrData.currentBed && (
                <div className="mt-3">
                  <span className="badge badge-blue">
                    Currently Admitted: {emrData.currentBed.wardName} ({emrData.currentBed.bedNumber})
                  </span>
                </div>
              )}
            </div>

            <div>
              <h4 className="mb-2">Prescriptions ({emrData.prescriptions.length})</h4>
              {emrData.prescriptions.length === 0 ? (
                <p className="text-sm text-muted">No prescriptions recorded yet.</p>
              ) : (
                emrData.prescriptions.map((rx) => (
                  <div key={rx._id} className="card card-body mb-2">
                    <div className="flex justify-between">
                      <strong>{rx.rxCode} — {rx.diagnosis}</strong>
                      <span className="text-xs text-muted">{rx.doctor?.name}</span>
                    </div>
                    <ul className="text-sm mt-2 mb-0" style={{ paddingLeft: 18 }}>
                      {rx.medicines.map((m, idx) => (
                        <li key={idx}>
                          {m.name} ({m.dosage}) — {m.frequency} for {m.duration}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <div>
              <h4 className="mb-2">Lab Reports ({emrData.labTests.length})</h4>
              {emrData.labTests.length === 0 ? (
                <p className="text-sm text-muted">No lab tests ordered.</p>
              ) : (
                <div className="table-wrap card">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Test</th>
                        <th>Status</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emrData.labTests.map((l) => (
                        <tr key={l._id}>
                          <td>{l.testName}</td>
                          <td>
                            <span className={`badge ${l.status === 'Completed' ? 'badge-green' : 'badge-amber'}`}>
                              {l.status}
                            </span>
                          </td>
                          <td>{l.resultValue ? `${l.resultValue} ${l.unit}` : 'Pending'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
