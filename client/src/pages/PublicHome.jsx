import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PhoneCall,
  Clock,
  ShieldCheck,
  CalendarPlus,
  Stethoscope,
  Building2,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function PublicHome() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    age: '',
    gender: 'Male',
    doctorId: '',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '10:30 AM',
    reason: '',
  });

  useEffect(() => {
    Promise.all([api.get('/doctors'), api.get('/doctors/departments')])
      .then(([docRes, deptRes]) => {
        setDoctors(docRes.data.doctors || []);
        setDepartments(deptRes.data.departments || []);
        if (docRes.data.doctors?.length) {
          setForm((prev) => ({ ...prev, doctorId: docRes.data.doctors[0]._id }));
        }
      })
      .catch(() => {
        showToast('Could not reach backend server. Ensure Express API is running on port 5000.', 'error');
      });
  }, [showToast]);

  const filteredDoctors = selectedDept
    ? doctors.filter((d) => d.department?._id === selectedDept)
    : doctors;

  const handleBook = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/appointments/public', form);
      setBookingSuccess(res.data.appointment);
      showToast('Appointment booked successfully!', 'success');
      setForm((prev) => ({ ...prev, name: '', phone: '', email: '', age: '', reason: '' }));
    } catch (err) {
      showToast(err.response?.data?.message || 'Booking failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const portalPath = user?.role === 'patient' ? '/portal/my-health' : '/portal/dashboard';

  return (
    <div>
      <div className="pub-emergency-bar">
        <div className="pub-container flex justify-between items-center flex-wrap gap-2">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1">
              <PhoneCall size={13} /> 24x7 Emergency & Ambulance: <strong>+91 20 4000 9999</strong>
            </span>
            <span className="flex items-center gap-1">
              <Clock size={13} /> OPD Hours: Mon – Sat, 8:30 AM – 8:00 PM
            </span>
          </div>
          <span className="flex items-center gap-1">
            <ShieldCheck size={13} /> NABH Accredited Multi-Specialty Hospital
          </span>
        </div>
      </div>

      <nav className="pub-nav">
        <div className="pub-container pub-nav-inner">
          <div className="brand">
            <div className="brand-icon">+</div>
            <span>ArogyaCare Hospital</span>
          </div>
          <div className="pub-links">
            <a href="#departments">Departments</a>
            <a href="#doctors">Our Doctors</a>
            <a href="#book">Book Appointment</a>
          </div>
          <div className="flex items-center gap-2">
            <a href="#book" className="btn btn-outline btn-sm">
              Book OPD
            </a>
            {user ? (
              <Link to={portalPath} className="btn btn-primary btn-sm">
                Go to Portal <ArrowRight size={14} />
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                Staff / Patient Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      <section className="pub-hero">
        <div className="pub-container pub-hero-grid">
          <div>
            <span className="badge badge-teal">
              <HeartPulse size={13} /> Compassionate Clinical Excellence
            </span>
            <h1>Advanced Healthcare & Unified Hospital Management</h1>
            <p>
              Book instant OPD consultations with senior specialists, access digital prescriptions
              and diagnostic lab reports, and experience seamless inpatient care.
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <a href="#book" className="btn btn-primary btn-lg">
                <CalendarPlus size={18} /> Book an Appointment
              </a>
              <Link to={user ? portalPath : '/login'} className="btn btn-outline btn-lg">
                {user ? 'Open HMS Dashboard' : 'HMS Staff & Patient Portal'}
              </Link>
            </div>

            <div className="pub-stats-row">
              <div className="pub-stat-box">
                <strong>{departments.length || 6}+</strong>
                <span className="text-sm text-muted">Specialty Departments</span>
              </div>
              <div className="pub-stat-box">
                <strong>{doctors.length || 6}+</strong>
                <span className="text-sm text-muted">Senior Consultants</span>
              </div>
              <div className="pub-stat-box">
                <strong>24x7</strong>
                <span className="text-sm text-muted">ICU & Trauma Care</span>
              </div>
            </div>
          </div>

          <div className="card" id="book">
            <div className="card-header">
              <h3 className="card-title">Instant OPD Appointment Booking</h3>
              <span className="badge badge-green">Live MongoDB Sync</span>
            </div>
            <div className="card-body">
              {bookingSuccess ? (
                <div
                  style={{
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    borderRadius: 10,
                    padding: 18,
                  }}
                >
                  <div className="flex items-center gap-2 font-bold" style={{ color: '#15803d', fontSize: 16 }}>
                    <CheckCircle2 size={20} /> Appointment Confirmed!
                  </div>
                  <p className="text-sm text-muted mt-2 mb-3">
                    Your booking code is <strong>{bookingSuccess.appointmentCode}</strong> for{' '}
                    <strong>{bookingSuccess.doctor?.name}</strong> on{' '}
                    <strong>{bookingSuccess.date}</strong> at <strong>{bookingSuccess.timeSlot}</strong>.
                  </p>
                  <div className="flex gap-2">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setBookingSuccess(null)}
                    >
                      Book Another
                    </button>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => navigate('/login')}
                    >
                      View in Patient Portal
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBook} className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Patient Full Name *</label>
                    <input
                      className="form-control"
                      required
                      placeholder="e.g. Rahul Verma"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input
                      className="form-control"
                      required
                      placeholder="+91 98xxx xxxxx"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Age</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="32"
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender</label>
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
                  <div className="form-group full">
                    <label className="form-label">Select Doctor *</label>
                    <select
                      className="form-control"
                      required
                      value={form.doctorId}
                      onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                    >
                      <option value="">Choose specialist...</option>
                      {doctors.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name} — {d.department?.name} (₹{d.consultationFee})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Preferred Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      required
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Time Slot *</label>
                    <select
                      className="form-control"
                      value={form.timeSlot}
                      onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                    >
                      <option>09:30 AM</option>
                      <option>10:30 AM</option>
                      <option>11:30 AM</option>
                      <option>02:30 PM</option>
                      <option>04:00 PM</option>
                      <option>05:30 PM</option>
                    </select>
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Chief Complaint / Reason *</label>
                    <input
                      className="form-control"
                      required
                      placeholder="Briefly describe symptoms or checkup need"
                      value={form.reason}
                      onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    />
                  </div>
                  <div className="form-group full">
                    <button className="btn btn-primary w-full" disabled={submitting}>
                      {submitting ? 'Confirming...' : 'Confirm Appointment'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="pub-section" id="departments">
        <div className="pub-container">
          <div className="flex justify-between items-center flex-wrap gap-3 mb-4">
            <div>
              <h2 className="pub-section-title">Centers of Excellence</h2>
              <p className="text-muted">Specialized clinical departments backed by modern diagnostics.</p>
            </div>
          </div>
          <div className="pub-grid-3">
            {departments.map((dept) => (
              <div className="card dept-card" key={dept._id}>
                <div className="dept-icon">
                  <Building2 size={22} />
                </div>
                <div className="flex justify-between items-center mb-1">
                  <h3 style={{ margin: 0, fontSize: 16.5 }}>{dept.name}</h3>
                  <span className="badge badge-teal">{dept.code}</span>
                </div>
                <p className="text-sm text-muted mb-2">{dept.description}</p>
                <div className="text-xs text-light">
                  Head: <strong>{dept.headDoctorName}</strong> • {dept.floor}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pub-section" id="doctors" style={{ background: '#ffffff', borderTop: '1px solid var(--border)' }}>
        <div className="pub-container">
          <div className="flex justify-between items-center flex-wrap gap-3 mb-4">
            <div>
              <h2 className="pub-section-title">Meet Our Specialists</h2>
              <p className="text-muted">Filter by department and book your OPD slot directly.</p>
            </div>
            <select
              className="form-control"
              style={{ width: 230 }}
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pub-grid-3">
            {filteredDoctors.map((doc) => (
              <div className="card" key={doc._id}>
                <div className="card-body">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="doctor-avatar">
                      {doc.name
                        .replace('Dr. ', '')
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-bold" style={{ fontSize: 15.5 }}>{doc.name}</div>
                      <div className="text-sm text-muted">{doc.specialization}</div>
                    </div>
                  </div>
                  <div className="text-sm text-muted mb-2">
                    <Stethoscope size={13} style={{ verticalAlign: 'middle' }} /> {doc.qualification}
                  </div>
                  <div className="flex justify-between items-center mt-3 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                    <div>
                      <span className="badge badge-blue">{doc.department?.name}</span>{' '}
                      <span className="text-sm font-semibold">₹{doc.consultationFee}</span>
                    </div>
                    <a
                      href="#book"
                      className="btn btn-outline btn-sm"
                      onClick={() => setForm((prev) => ({ ...prev, doctorId: doc._id }))}
                    >
                      Book
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="pub-footer">
        <div className="pub-container flex justify-between items-center flex-wrap gap-3">
          <div>
            <strong style={{ color: '#fff' }}>ArogyaCare Multi-Specialty Hospital</strong> — Full-Stack MERN HMS
          </div>
          <div>Emergency: +91 20 4000 9999 • info@arogyacare.in</div>
        </div>
      </footer>
    </div>
  );
}
