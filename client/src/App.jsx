import React from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import Layout from './components/Layout';

import PublicHome from './pages/PublicHome';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Appointments from './pages/Appointments';
import Doctors from './pages/Doctors';
import Wards from './pages/Wards';
import Consultation from './pages/Consultation';
import Pharmacy from './pages/Pharmacy';
import Laboratory from './pages/Laboratory';
import Billing from './pages/Billing';
import PatientPortal from './pages/PatientPortal';

function ProtectedPortal({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading session...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'patient' ? '/portal/my-health' : '/portal/dashboard'} replace />;
  }
  return <Layout>{children}</Layout>;
}

const Router = import.meta.env.VITE_USE_HASH_ROUTER === 'true' ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<PublicHome />} />
            <Route path="/login" element={<Login />} />

            <Route
              path="/portal/dashboard"
              element={
                <ProtectedPortal roles={['admin', 'doctor', 'receptionist']}>
                  <Dashboard />
                </ProtectedPortal>
              }
            />
            <Route
              path="/portal/patients"
              element={
                <ProtectedPortal roles={['admin', 'doctor', 'receptionist']}>
                  <Patients />
                </ProtectedPortal>
              }
            />
            <Route
              path="/portal/appointments"
              element={
                <ProtectedPortal roles={['admin', 'doctor', 'receptionist']}>
                  <Appointments />
                </ProtectedPortal>
              }
            />
            <Route
              path="/portal/doctors"
              element={
                <ProtectedPortal roles={['admin', 'receptionist']}>
                  <Doctors />
                </ProtectedPortal>
              }
            />
            <Route
              path="/portal/wards"
              element={
                <ProtectedPortal roles={['admin', 'doctor', 'receptionist']}>
                  <Wards />
                </ProtectedPortal>
              }
            />
            <Route
              path="/portal/consultation"
              element={
                <ProtectedPortal roles={['admin', 'doctor']}>
                  <Consultation />
                </ProtectedPortal>
              }
            />
            <Route
              path="/portal/pharmacy"
              element={
                <ProtectedPortal roles={['admin', 'doctor', 'receptionist']}>
                  <Pharmacy />
                </ProtectedPortal>
              }
            />
            <Route
              path="/portal/labs"
              element={
                <ProtectedPortal roles={['admin', 'doctor', 'receptionist']}>
                  <Laboratory />
                </ProtectedPortal>
              }
            />
            <Route
              path="/portal/billing"
              element={
                <ProtectedPortal roles={['admin', 'receptionist']}>
                  <Billing />
                </ProtectedPortal>
              }
            />
            <Route
              path="/portal/my-health"
              element={
                <ProtectedPortal roles={['patient']}>
                  <PatientPortal />
                </ProtectedPortal>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}
