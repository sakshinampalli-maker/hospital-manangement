import React, { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Printer } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import PrintModal from '../components/PrintModal';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export default function PatientPortal() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labs, setLabs] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [bookOpen, setBookOpen] = useState(false);
  const [bookForm, setBookForm] = useState({
    doctor: '',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '10:30 AM',
    reason: '',
  });

  const [printRx, setPrintRx] = useState(null);

  const loadMyData = useCallback(async () => {
    try {
      const [aptRes, rxRes, labRes, invRes, docRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/clinical/prescriptions'),
        api.get('/clinical/labs'),
        api.get('/billing/invoices'),
        api.get('/doctors'),
      ]);
      setAppointments(aptRes.data.appointments || []);
      setPrescriptions(rxRes.data.prescriptions || []);
      setLabs(labRes.data.labTests || []);
      setInvoices(invRes.data.invoices || []);
      setDoctors(docRes.data.doctors || []);
    } catch {
      showToast('Failed to load your health records', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadMyData();
  }, [loadMyData]);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await api.post('/appointments', bookForm);
      showToast('Appointment booked!', 'success');
      setBookOpen(false);
      setBookForm((p) => ({ ...p, reason: '' }));
      loadMyData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Booking failed', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Health Portal</h1>
          <p className="page-subtitle">
            Welcome, {user?.name} {user?.patientProfile?.uhid ? `(${user.patientProfile.uhid})` : ''}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setBookOpen(true)}>
          <CalendarPlus size={16} /> Book New Appointment
        </button>
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Appointments ({appointments.length})</h3>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Date & Slot</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <div className="font-semibold">{a.doctor?.name}</div>
                      <div className="text-xs text-light">{a.department?.name}</div>
                    </td>
                    <td>{a.date} • {a.timeSlot}</td>
                    <td><span className="badge badge-teal">{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Prescriptions ({prescriptions.length})</h3>
          </div>
          <div className="card-body flex-col gap-3">
            {prescriptions.map((rx) => (
              <div key={rx._id} className="card card-body" style={{ background: '#f8fafc' }}>
                <div className="flex justify-between items-center">
                  <strong>{rx.rxCode} — {rx.diagnosis}</strong>
                  <button className="btn btn-outline btn-sm" onClick={() => setPrintRx(rx)}>
                    <Printer size={13} /> Print
                  </button>
                </div>
                <div className="text-xs text-muted mt-1">{rx.doctor?.name}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Lab Reports ({labs.length})</h3>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Test</th>
                  <th>Status</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {labs.map((l) => (
                  <tr key={l._id}>
                    <td>{l.testName}</td>
                    <td><span className="badge badge-blue">{l.status}</span></td>
                    <td>{l.resultValue ? `${l.resultValue} ${l.unit}` : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Bills & Invoices ({invoices.length})</h3>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv._id}>
                    <td>{inv.invoiceNumber}</td>
                    <td>₹{inv.grandTotal}</td>
                    <td>
                      <span className={`badge ${inv.status === 'Paid' ? 'badge-green' : 'badge-amber'}`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal isOpen={bookOpen} onClose={() => setBookOpen(false)} title="Book OPD Consultation">
        <form onSubmit={handleBook} className="flex-col gap-3">
          <div className="form-group">
            <label className="form-label">Select Doctor *</label>
            <select className="form-control" required value={bookForm.doctor} onChange={(e) => setBookForm({ ...bookForm, doctor: e.target.value })}>
              <option value="">Choose specialist...</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>{d.name} — {d.department?.name} (₹{d.consultationFee})</option>
              ))}
            </select>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input type="date" className="form-control" required value={bookForm.date} onChange={(e) => setBookForm({ ...bookForm, date: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Slot *</label>
              <select className="form-control" value={bookForm.timeSlot} onChange={(e) => setBookForm({ ...bookForm, timeSlot: e.target.value })}>
                <option>09:30 AM</option>
                <option>10:30 AM</option>
                <option>11:30 AM</option>
                <option>02:30 PM</option>
                <option>04:00 PM</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Reason / Symptoms *</label>
            <input className="form-control" required value={bookForm.reason} onChange={(e) => setBookForm({ ...bookForm, reason: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-outline" onClick={() => setBookOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Confirm Booking</button>
          </div>
        </form>
      </Modal>

      <PrintModal isOpen={Boolean(printRx)} onClose={() => setPrintRx(null)} title={`Prescription ${printRx?.rxCode || ''}`}>
        {printRx && (
          <div>
            <p><strong>Diagnosis:</strong> {printRx.diagnosis}</p>
            <ul>
              {printRx.medicines.map((m, i) => (
                <li key={i}>{m.name} — {m.dosage}, {m.frequency} ({m.duration})</li>
              ))}
            </ul>
            {printRx.advice && <p><strong>Advice:</strong> {printRx.advice}</p>}
          </div>
        )}
      </PrintModal>
    </div>
  );
}
