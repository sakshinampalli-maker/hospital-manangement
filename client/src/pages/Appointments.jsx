import React, { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Activity } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export default function Appointments() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [bookOpen, setBookOpen] = useState(false);
  const [bookForm, setBookForm] = useState({
    patient: '',
    doctor: '',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '10:30 AM',
    type: 'OPD',
    reason: '',
  });

  const [vitalsModal, setVitalsModal] = useState(null);
  const [vitalsForm, setVitalsForm] = useState({
    bp: '',
    temperature: '',
    pulse: '',
    spo2: '',
    weight: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aptRes, patRes, docRes] = await Promise.all([
        api.get('/appointments', { params: statusFilter !== 'All' ? { status: statusFilter } : {} }),
        api.get('/patients'),
        api.get('/doctors'),
      ]);
      setAppointments(aptRes.data.appointments || []);
      setPatients(patRes.data.patients || []);
      setDoctors(docRes.data.doctors || []);
    } catch {
      showToast('Failed to load appointments', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await api.post('/appointments', bookForm);
      showToast('Appointment scheduled', 'success');
      setBookOpen(false);
      setBookForm((p) => ({ ...p, reason: '' }));
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Booking failed', 'error');
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      showToast(`Status updated to ${status}`, 'success');
      loadAll();
    } catch {
      showToast('Could not update status', 'error');
    }
  };

  const openVitals = (apt) => {
    setVitalsModal(apt);
    setVitalsForm({
      bp: apt.vitals?.bp || '120/80 mmHg',
      temperature: apt.vitals?.temperature || '98.6 °F',
      pulse: apt.vitals?.pulse || '74 bpm',
      spo2: apt.vitals?.spo2 || '98%',
      weight: apt.vitals?.weight || '68 kg',
    });
  };

  const saveVitals = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/appointments/${vitalsModal._id}/status`, {
        status: vitalsModal.status === 'Scheduled' ? 'Checked-In' : vitalsModal.status,
        vitals: vitalsForm,
      });
      showToast('Patient vitals recorded', 'success');
      setVitalsModal(null);
      loadAll();
    } catch {
      showToast('Failed to save vitals', 'error');
    }
  };

  const canBook = ['admin', 'receptionist'].includes(user?.role);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments & OPD Queue</h1>
          <p className="page-subtitle">Schedule visits, triage vitals, and track live consultation workflow</p>
        </div>
        {canBook && (
          <button className="btn btn-primary" onClick={() => setBookOpen(true)}>
            <CalendarPlus size={16} /> Book Appointment
          </button>
        )}
      </div>

      <div className="filter-bar">
        <div className="tabs">
          {['All', 'Scheduled', 'Checked-In', 'In Consultation', 'Completed', 'Cancelled'].map((s) => (
            <button
              key={s}
              className={`tab-btn ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Patient</th>
                <th>Doctor / Dept</th>
                <th>Date & Slot</th>
                <th>Type</th>
                <th>Vitals</th>
                <th>Status</th>
                <th className="text-right">Workflow Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8}>Loading queue...</td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-muted">
                    No appointments match this filter.
                  </td>
                </tr>
              ) : (
                appointments.map((apt) => (
                  <tr key={apt._id}>
                    <td>
                      <span className="badge badge-gray">{apt.appointmentCode}</span>
                    </td>
                    <td>
                      <div className="font-semibold">{apt.patient?.name}</div>
                      <div className="text-xs text-light">
                        {apt.patient?.uhid} • {apt.reason}
                      </div>
                    </td>
                    <td>
                      <div>{apt.doctor?.name}</div>
                      <div className="text-xs text-light">{apt.department?.name}</div>
                    </td>
                    <td>
                      <div>{apt.date}</div>
                      <div className="text-xs text-muted">{apt.timeSlot}</div>
                    </td>
                    <td>
                      <span className="badge badge-teal">{apt.type}</span>
                    </td>
                    <td className="text-xs">
                      {apt.vitals?.bp ? `${apt.vitals.bp} • ${apt.vitals.spo2}` : 'Not recorded'}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          apt.status === 'Completed'
                            ? 'badge-green'
                            : apt.status === 'In Consultation'
                              ? 'badge-purple'
                              : apt.status === 'Checked-In'
                                ? 'badge-blue'
                                : apt.status === 'Cancelled'
                                  ? 'badge-red'
                                  : 'badge-amber'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-2">
                        {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                          <button className="btn btn-outline btn-sm" onClick={() => openVitals(apt)}>
                            <Activity size={13} /> Vitals
                          </button>
                        )}
                        {apt.status === 'Scheduled' && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => changeStatus(apt._id, 'Checked-In')}
                          >
                            Check In
                          </button>
                        )}
                        {apt.status === 'Checked-In' && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => changeStatus(apt._id, 'In Consultation')}
                          >
                            Start Consult
                          </button>
                        )}
                        {apt.status === 'In Consultation' && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => changeStatus(apt._id, 'Completed')}
                          >
                            Complete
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

      <Modal isOpen={bookOpen} onClose={() => setBookOpen(false)} title="Schedule OPD Appointment">
        <form onSubmit={handleBook} className="form-grid">
          <div className="form-group full">
            <label className="form-label">Select Patient *</label>
            <select
              className="form-control"
              required
              value={bookForm.patient}
              onChange={(e) => setBookForm({ ...bookForm, patient: e.target.value })}
            >
              <option value="">Choose patient...</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.uhid}) — {p.phone}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group full">
            <label className="form-label">Select Doctor *</label>
            <select
              className="form-control"
              required
              value={bookForm.doctor}
              onChange={(e) => setBookForm({ ...bookForm, doctor: e.target.value })}
            >
              <option value="">Choose doctor...</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} — {d.department?.name} (₹{d.consultationFee})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date *</label>
            <input
              type="date"
              className="form-control"
              required
              value={bookForm.date}
              onChange={(e) => setBookForm({ ...bookForm, date: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Time Slot *</label>
            <select
              className="form-control"
              value={bookForm.timeSlot}
              onChange={(e) => setBookForm({ ...bookForm, timeSlot: e.target.value })}
            >
              <option>09:30 AM</option>
              <option>10:30 AM</option>
              <option>11:30 AM</option>
              <option>02:30 PM</option>
              <option>04:00 PM</option>
              <option>05:30 PM</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Visit Type</label>
            <select
              className="form-control"
              value={bookForm.type}
              onChange={(e) => setBookForm({ ...bookForm, type: e.target.value })}
            >
              <option>OPD</option>
              <option>Follow-up</option>
              <option>Emergency</option>
              <option>Teleconsultation</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Chief Complaint *</label>
            <input
              className="form-control"
              required
              value={bookForm.reason}
              onChange={(e) => setBookForm({ ...bookForm, reason: e.target.value })}
            />
          </div>
          <div className="form-group full flex justify-end gap-2 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setBookOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(vitalsModal)}
        onClose={() => setVitalsModal(null)}
        title={`Record Vitals — ${vitalsModal?.patient?.name || ''}`}
      >
        <form onSubmit={saveVitals} className="form-grid">
          <div className="form-group">
            <label className="form-label">Blood Pressure</label>
            <input
              className="form-control"
              value={vitalsForm.bp}
              onChange={(e) => setVitalsForm({ ...vitalsForm, bp: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Temperature</label>
            <input
              className="form-control"
              value={vitalsForm.temperature}
              onChange={(e) => setVitalsForm({ ...vitalsForm, temperature: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Pulse</label>
            <input
              className="form-control"
              value={vitalsForm.pulse}
              onChange={(e) => setVitalsForm({ ...vitalsForm, pulse: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">SpO2</label>
            <input
              className="form-control"
              value={vitalsForm.spo2}
              onChange={(e) => setVitalsForm({ ...vitalsForm, spo2: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Weight</label>
            <input
              className="form-control"
              value={vitalsForm.weight}
              onChange={(e) => setVitalsForm({ ...vitalsForm, weight: e.target.value })}
            />
          </div>
          <div className="form-group full flex justify-end gap-2 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setVitalsModal(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Vitals & Check In
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
