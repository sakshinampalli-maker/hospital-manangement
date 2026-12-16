import React, { useCallback, useEffect, useState } from 'react';
import { BedDouble, Plus, LogOut, Sparkles } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export default function Wards() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [beds, setBeds] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [wardFilter, setWardFilter] = useState('All');

  const [admitBed, setAdmitBed] = useState(null);
  const [admitForm, setAdmitForm] = useState({
    patientId: '',
    doctorId: '',
    admissionDiagnosis: '',
  });

  const [addBedOpen, setAddBedOpen] = useState(false);
  const [bedForm, setBedForm] = useState({
    bedNumber: '',
    wardName: 'General Ward A',
    wardType: 'General',
    dailyCharge: 1500,
  });

  const loadData = useCallback(async () => {
    try {
      const [bedRes, patRes, docRes] = await Promise.all([
        api.get('/wards/beds'),
        api.get('/patients'),
        api.get('/doctors'),
      ]);
      setBeds(bedRes.data.beds || []);
      setPatients(patRes.data.patients || []);
      setDoctors(docRes.data.doctors || []);
    } catch {
      showToast('Failed to load ward beds', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/wards/beds/${admitBed._id}/admit`, admitForm);
      showToast(`Patient admitted to ${admitBed.bedNumber}`, 'success');
      setAdmitBed(null);
      setAdmitForm({ patientId: '', doctorId: '', admissionDiagnosis: '' });
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Admission failed', 'error');
    }
  };

  const handleDischarge = async (bed) => {
    try {
      const res = await api.post(`/wards/beds/${bed._id}/discharge`, { generateBill: true });
      const inv = res.data.invoice;
      showToast(
        inv
          ? `Discharged! Auto-generated invoice ${inv.invoiceNumber} (₹${inv.grandTotal})`
          : 'Patient discharged',
        'success'
      );
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Discharge failed', 'error');
    }
  };

  const markAvailable = async (bed) => {
    try {
      await api.patch(`/wards/beds/${bed._id}/status`, { status: 'Available' });
      showToast(`${bed.bedNumber} is now Available`, 'info');
      loadData();
    } catch {
      showToast('Could not update bed status', 'error');
    }
  };

  const handleCreateBed = async (e) => {
    e.preventDefault();
    try {
      await api.post('/wards/beds', bedForm);
      showToast('New bed added to ward', 'success');
      setAddBedOpen(false);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add bed', 'error');
    }
  };

  const filtered = wardFilter === 'All' ? beds : beds.filter((b) => b.wardType === wardFilter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">IPD Wards & Bed Management</h1>
          <p className="page-subtitle">Live bed allocation, patient admission & automated discharge billing</p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setAddBedOpen(true)}>
            <Plus size={16} /> Add Bed
          </button>
        )}
      </div>

      <div className="filter-bar">
        <div className="tabs">
          {['All', 'ICU', 'Private', 'Semi-Private', 'General', 'Maternity'].map((w) => (
            <button
              key={w}
              className={`tab-btn ${wardFilter === w ? 'active' : ''}`}
              onClick={() => setWardFilter(w)}
            >
              {w}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <span className="badge badge-green">
            Available: {beds.filter((b) => b.status === 'Available').length}
          </span>
          <span className="badge badge-blue">
            Occupied: {beds.filter((b) => b.status === 'Occupied').length}
          </span>
          <span className="badge badge-amber">
            Cleaning: {beds.filter((b) => b.status === 'Cleaning').length}
          </span>
        </div>
      </div>

      <div className="bed-grid">
        {filtered.map((bed) => (
          <div key={bed._id} className={`bed-card ${bed.status.toLowerCase()}`}>
            <div className="flex justify-between items-center">
              <strong className="flex items-center gap-1">
                <BedDouble size={16} /> {bed.bedNumber}
              </strong>
              <span
                className={`badge ${
                  bed.status === 'Available'
                    ? 'badge-green'
                    : bed.status === 'Occupied'
                      ? 'badge-blue'
                      : 'badge-amber'
                }`}
              >
                {bed.status}
              </span>
            </div>
            <div className="text-xs text-muted">
              {bed.wardName} • ₹{bed.dailyCharge}/day
            </div>

            {bed.status === 'Occupied' && bed.currentPatient ? (
              <div className="mt-1" style={{ fontSize: 12.5 }}>
                <div className="font-semibold">{bed.currentPatient.name}</div>
                <div className="text-xs text-light">{bed.currentPatient.uhid}</div>
                <div className="text-xs text-muted mt-1">{bed.admissionDiagnosis}</div>
                <button
                  className="btn btn-outline btn-sm w-full mt-2"
                  onClick={() => handleDischarge(bed)}
                >
                  <LogOut size={13} /> Discharge & Bill
                </button>
              </div>
            ) : bed.status === 'Cleaning' ? (
              <button className="btn btn-outline btn-sm w-full mt-2" onClick={() => markAvailable(bed)}>
                <Sparkles size={13} /> Mark Sanitized
              </button>
            ) : (
              <button className="btn btn-primary btn-sm w-full mt-2" onClick={() => setAdmitBed(bed)}>
                Admit Patient
              </button>
            )}
          </div>
        ))}
      </div>

      <Modal
        isOpen={Boolean(admitBed)}
        onClose={() => setAdmitBed(null)}
        title={`Admit Patient to ${admitBed?.bedNumber || ''}`}
      >
        <form onSubmit={handleAdmit} className="flex-col gap-3">
          <div className="form-group">
            <label className="form-label">Select Patient *</label>
            <select
              className="form-control"
              required
              value={admitForm.patientId}
              onChange={(e) => setAdmitForm({ ...admitForm, patientId: e.target.value })}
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
            <label className="form-label">Attending Doctor *</label>
            <select
              className="form-control"
              required
              value={admitForm.doctorId}
              onChange={(e) => setAdmitForm({ ...admitForm, doctorId: e.target.value })}
            >
              <option value="">Choose doctor...</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.department?.name})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Admission Diagnosis / Notes *</label>
            <textarea
              className="form-control"
              required
              value={admitForm.admissionDiagnosis}
              onChange={(e) => setAdmitForm({ ...admitForm, admissionDiagnosis: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setAdmitBed(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm IPD Admission
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={addBedOpen} onClose={() => setAddBedOpen(false)} title="Add Ward Bed">
        <form onSubmit={handleCreateBed} className="form-grid">
          <div className="form-group">
            <label className="form-label">Bed Number *</label>
            <input
              className="form-control"
              required
              placeholder="e.g. GEN-304"
              value={bedForm.bedNumber}
              onChange={(e) => setBedForm({ ...bedForm, bedNumber: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ward Type</label>
            <select
              className="form-control"
              value={bedForm.wardType}
              onChange={(e) => setBedForm({ ...bedForm, wardType: e.target.value })}
            >
              <option>General</option>
              <option>Semi-Private</option>
              <option>Private</option>
              <option>ICU</option>
              <option>Maternity</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Ward Name *</label>
            <input
              className="form-control"
              required
              value={bedForm.wardName}
              onChange={(e) => setBedForm({ ...bedForm, wardName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Daily Charge (₹) *</label>
            <input
              type="number"
              className="form-control"
              required
              value={bedForm.dailyCharge}
              onChange={(e) => setBedForm({ ...bedForm, dailyCharge: Number(e.target.value) })}
            />
          </div>
          <div className="form-group full flex justify-end gap-2 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setAddBedOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Add Bed
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
