import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@arogyacare.in', password: 'password123', desc: 'Full hospital control & analytics' },
  { role: 'Doctor', email: 'doctor@arogyacare.in', password: 'password123', desc: 'Consultations, EMR & E-Prescriptions' },
  { role: 'Receptionist', email: 'reception@arogyacare.in', password: 'password123', desc: 'OPD check-in, wards & billing' },
  { role: 'Patient', email: 'patient@arogyacare.in', password: 'password123', desc: 'Appointments, reports & invoices' },
];

export default function Login() {
  const { login, registerPatient } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);

  const [email, setEmail] = useState('admin@arogyacare.in');
  const [password, setPassword] = useState('password123');

  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    age: '',
    gender: 'Male',
    bloodGroup: 'O+',
    address: '',
  });

  const redirectByRole = (role) => {
    if (role === 'patient') navigate('/portal/my-health');
    else navigate('/portal/dashboard');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      showToast(`Welcome back, ${loggedUser.name}`, 'success');
      redirectByRole(loggedUser.role);
    } catch (err) {
      showToast(err.response?.data?.message || 'Login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setSubmitting(true);
    try {
      const loggedUser = await login(acc.email, acc.password);
      showToast(`Signed in as ${acc.role}`, 'success');
      redirectByRole(loggedUser.role);
    } catch (err) {
      showToast(err.response?.data?.message || 'Demo login failed. Is MongoDB/Express running?', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await registerPatient(regForm);
      showToast('Patient account created!', 'success');
      redirectByRole(created.role);
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-left">
          <div className="flex justify-between items-center mb-4">
            <div className="brand">
              <div className="brand-icon">+</div>
              <span>ArogyaCare HMS</span>
            </div>
            <Link to="/" className="btn btn-ghost btn-sm">
              <ArrowLeft size={14} /> Public Site
            </Link>
          </div>

          <div className="tabs mb-4">
            <button
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => setMode('login')}
            >
              <Lock size={13} style={{ verticalAlign: 'middle' }} /> Portal Login
            </button>
            <button
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => setMode('register')}
            >
              <UserPlus size={13} style={{ verticalAlign: 'middle' }} /> New Patient Sign Up
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="flex-col gap-3">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button className="btn btn-primary btn-lg w-full mt-2" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign In to HMS'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="form-grid">
              <div className="form-group full">
                <label className="form-label">Full Name *</label>
                <input
                  className="form-control"
                  required
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  minLength={6}
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input
                  className="form-control"
                  required
                  value={regForm.phone}
                  onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Age *</label>
                <input
                  type="number"
                  className="form-control"
                  required
                  value={regForm.age}
                  onChange={(e) => setRegForm({ ...regForm, age: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select
                  className="form-control"
                  value={regForm.gender}
                  onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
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
                  value={regForm.bloodGroup}
                  onChange={(e) => setRegForm({ ...regForm, bloodGroup: e.target.value })}
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((bg) => (
                    <option key={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div className="form-group full">
                <button className="btn btn-primary w-full" disabled={submitting}>
                  {submitting ? 'Creating Account...' : 'Create Patient Account'}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="auth-right">
          <div>
            <h3 style={{ margin: '0 0 6px' }}>1-Click Demo Role Access</h3>
            <p className="text-sm text-muted mb-3">
              Test every role-based workflow with seeded MongoDB credentials (password:{' '}
              <code>password123</code>).
            </p>
            <div className="flex-col gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  className="demo-cred-btn"
                  onClick={() => handleQuickDemo(acc)}
                  disabled={submitting}
                >
                  <div className="flex justify-between items-center">
                    <strong>{acc.role} Portal</strong>
                    <span className="badge badge-teal">{acc.email}</span>
                  </div>
                  <div className="text-xs text-muted mt-1">{acc.desc}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="text-xs text-light mt-4">
            JWT authentication • Role-Based Access Control • MongoDB + Express + React + Node.js
          </div>
        </div>
      </div>
    </div>
  );
}
