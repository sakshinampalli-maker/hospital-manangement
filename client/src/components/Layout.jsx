import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  Stethoscope,
  BedDouble,
  ClipboardPlus,
  Pill,
  FlaskConical,
  ReceiptIndianRupee,
  LogOut,
  Globe,
  Menu,
  ShieldCheck,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_CONFIG = [
  {
    section: 'Overview',
    roles: ['admin', 'doctor', 'receptionist'],
    items: [{ to: '/portal/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    section: 'Patient Care',
    roles: ['admin', 'doctor', 'receptionist'],
    items: [
      { to: '/portal/appointments', label: 'Appointments & Queue', icon: CalendarClock },
      { to: '/portal/patients', label: 'Patients & EMR', icon: Users },
      { to: '/portal/consultation', label: 'Consultation & Rx', icon: ClipboardPlus, roles: ['admin', 'doctor'] },
      { to: '/portal/wards', label: 'Wards & Beds (IPD)', icon: BedDouble },
    ],
  },
  {
    section: 'Operations & Diagnostics',
    roles: ['admin', 'doctor', 'receptionist'],
    items: [
      { to: '/portal/labs', label: 'Laboratory Reports', icon: FlaskConical },
      { to: '/portal/pharmacy', label: 'Pharmacy & Stock', icon: Pill },
      { to: '/portal/billing', label: 'Billing & Invoices', icon: ReceiptIndianRupee, roles: ['admin', 'receptionist'] },
      { to: '/portal/doctors', label: 'Doctors & Depts', icon: Stethoscope, roles: ['admin', 'receptionist'] },
    ],
  },
  {
    section: 'Patient Self-Service',
    roles: ['patient'],
    items: [{ to: '/portal/my-health', label: 'My Health Portal', icon: UserCircle }],
  },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand">
            <div className="brand-icon">+</div>
            <div>
              <div>ArogyaCare</div>
              <div className="text-xs" style={{ color: '#94a3b8', fontWeight: 500 }}>
                MERN HMS Portal
              </div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_CONFIG.filter((sec) => sec.roles.includes(user?.role)).map((sec) => (
            <div key={sec.section}>
              <div className="nav-section-label">{sec.section}</div>
              {sec.items
                .filter((item) => !item.roles || item.roles.includes(user?.role))
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            className="btn btn-outline w-full btn-sm mb-2"
            style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155' }}
            onClick={() => navigate('/')}
          >
            <Globe size={15} /> Public Hospital Site
          </button>
          <button
            className="btn btn-ghost w-full btn-sm"
            style={{ color: '#fca5a5' }}
            onClick={handleLogout}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              className="btn btn-outline btn-sm mobile-menu-btn"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              <Menu size={17} />
            </button>
            <span className="badge badge-teal">
              <ShieldCheck size={13} /> Role: {user?.role?.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="font-semibold" style={{ fontSize: 13.5 }}>
                {user?.name}
              </div>
              <div className="text-xs text-light">{user?.email}</div>
            </div>
          </div>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}
