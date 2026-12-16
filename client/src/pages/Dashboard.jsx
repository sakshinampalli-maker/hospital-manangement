import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  BedDouble,
  IndianRupee,
  AlertTriangle,
  FlaskConical,
  ArrowRight,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../components/Toast';

export default function Dashboard() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch(() => showToast('Failed to load dashboard metrics', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) return <div className="card card-body">Loading hospital analytics from MongoDB...</div>;
  if (!data) return null;

  const { kpis, appointmentsByDepartment, wardSummary, todayQueue, lowStockMedicines } = data;
  const maxDeptCount = Math.max(1, ...appointmentsByDepartment.map((d) => d.count));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Hospital Operations Dashboard</h1>
          <p className="page-subtitle">Real-time clinical, ward occupancy & billing summary</p>
        </div>
        <div className="flex gap-2">
          <Link to="/portal/appointments" className="btn btn-outline">
            Manage Queue
          </Link>
          <Link to="/portal/patients" className="btn btn-primary">
            + Register Patient
          </Link>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Registered Patients</div>
            <div className="kpi-value">{kpis.totalPatients}</div>
            <div className="kpi-meta">{kpis.totalDoctors} active consultants</div>
          </div>
          <div className="kpi-icon" style={{ background: '#ccfbf1', color: '#0f766e' }}>
            <Users size={20} />
          </div>
        </div>

        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Today&apos;s OPD Queue</div>
            <div className="kpi-value">{kpis.todayAppointmentsCount}</div>
            <div className="kpi-meta">{kpis.pendingLabsCount} pending lab orders</div>
          </div>
          <div className="kpi-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
            <CalendarCheck size={20} />
          </div>
        </div>

        <div className="card kpi-card">
          <div>
            <div className="kpi-label">IPD Bed Occupancy</div>
            <div className="kpi-value">
              {kpis.occupiedBeds} / {kpis.totalBeds}
            </div>
            <div className="kpi-meta">{kpis.availableBeds} beds available now</div>
          </div>
          <div className="kpi-icon" style={{ background: '#ede9fe', color: '#6d28d9' }}>
            <BedDouble size={20} />
          </div>
        </div>

        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Collected Revenue</div>
            <div className="kpi-value">₹{kpis.totalRevenue.toLocaleString('en-IN')}</div>
            <div className="kpi-meta">₹{kpis.pendingDues.toLocaleString('en-IN')} pending dues</div>
          </div>
          <div className="kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
            <IndianRupee size={20} />
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Today&apos;s Appointment Queue</h3>
            <Link to="/portal/appointments" className="text-sm font-semibold flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor / Dept</th>
                  <th>Slot</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {todayQueue.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-muted">
                      No appointments scheduled for today yet.
                    </td>
                  </tr>
                ) : (
                  todayQueue.map((apt) => (
                    <tr key={apt._id}>
                      <td>
                        <div className="font-semibold">{apt.patient?.name}</div>
                        <div className="text-xs text-light">{apt.patient?.uhid}</div>
                      </td>
                      <td>
                        <div>{apt.doctor?.name}</div>
                        <div className="text-xs text-light">{apt.department?.name}</div>
                      </td>
                      <td>{apt.timeSlot}</td>
                      <td>
                        <span
                          className={`badge ${
                            apt.status === 'Completed'
                              ? 'badge-green'
                              : apt.status === 'In Consultation'
                                ? 'badge-purple'
                                : apt.status === 'Checked-In'
                                  ? 'badge-blue'
                                  : 'badge-amber'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex-col gap-4">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Visits by Department</h3>
            </div>
            <div className="card-body flex-col gap-3">
              {appointmentsByDepartment.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold">{item.name}</span>
                    <span className="text-muted">{item.count}</span>
                  </div>
                  <div style={{ height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${Math.round((item.count / maxDeptCount) * 100)}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #0f766e, #0284c7)',
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Ward Occupancy Summary</h3>
              <Link to="/portal/wards" className="text-sm font-semibold">
                Bed Map
              </Link>
            </div>
            <div className="card-body flex-col gap-2">
              {wardSummary.map((w) => (
                <div key={w.wardType} className="flex justify-between items-center text-sm">
                  <span className="font-semibold">{w.wardType}</span>
                  <span>
                    <span className="badge badge-blue">{w.occupied} occupied</span>{' '}
                    <span className="badge badge-green">{w.available} free</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title flex items-center gap-2">
                <AlertTriangle size={16} color="#b45309" /> Low Stock Alerts
              </h3>
              <Link to="/portal/pharmacy" className="text-sm font-semibold">
                Restock
              </Link>
            </div>
            <div className="card-body">
              {lowStockMedicines.length === 0 ? (
                <div className="text-sm text-muted flex items-center gap-2">
                  <FlaskConical size={15} /> All pharmacy medicines are adequately stocked.
                </div>
              ) : (
                <div className="flex-col gap-2">
                  {lowStockMedicines.map((m) => (
                    <div key={m._id} className="flex justify-between items-center text-sm">
                      <span>{m.name}</span>
                      <span className="badge badge-red">{m.stock} left</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
