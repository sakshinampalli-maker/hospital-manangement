import React, { useCallback, useEffect, useState } from 'react';
import { UserPlus, Building2 } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export default function Doctors() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [docModal, setDocModal] = useState(false);
  const [deptModal, setDeptModal] = useState(false);

  const [docForm, setDocForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    specialization: '',
    qualification: '',
    experienceYears: 5,
    consultationFee: 700,
    createLogin: true,
    password: 'password123',
  });

  const [deptForm, setDeptForm] = useState({
    name: '',
    code: '',
    description: '',
    floor: '1st Floor',
    headDoctorName: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [docRes, deptRes] = await Promise.all([
        api.get('/doctors'),
        api.get('/doctors/departments'),
      ]);
      setDoctors(docRes.data.doctors || []);
      setDepartments(deptRes.data.departments || []);
      if (deptRes.data.departments?.length) {
        setDocForm((p) => ({ ...p, department: p.department || deptRes.data.departments[0]._id }));
      }
    } catch {
      showToast('Failed to load doctors & departments', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/doctors', docForm);
      showToast('Doctor added successfully', 'success');
      setDocModal(false);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add doctor', 'error');
    }
  };

  const handleAddDept = async (e) => {
    e.preventDefault();
    try {
      await api.post('/doctors/departments', deptForm);
      showToast('Department created', 'success');
      setDeptModal(false);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create department', 'error');
    }
  };

  const toggleStatus = async (doc) => {
    const next = doc.status === 'Available' ? 'On Leave' : 'Available';
    try {
      await api.put(`/doctors/${doc._id}`, { status: next });
      showToast(`${doc.name} marked ${next}`, 'info');
      loadData();
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctors & Clinical Departments</h1>
          <p className="page-subtitle">Manage specialist profiles, consultation fees & department heads</p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={() => setDeptModal(true)}>
              <Building2 size={16} /> + Department
            </button>
            <button className="btn btn-primary" onClick={() => setDocModal(true)}>
              <UserPlus size={16} /> + Add Doctor
            </button>
          </div>
        )}
      </div>

      <div className="pub-grid-3 mb-4">
        {departments.map((d) => (
          <div className="card card-body" key={d._id}>
            <div className="flex justify-between items-center mb-1">
              <strong>{d.name}</strong>
              <span className="badge badge-teal">{d.code}</span>
            </div>
            <div className="text-sm text-muted">{d.description}</div>
            <div className="text-xs text-light mt-2">
              {d.floor} • Head: {d.headDoctorName || 'TBD'}
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Consultant Directory ({doctors.length})</h3>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Department</th>
                <th>Qualification</th>
                <th>Experience</th>
                <th>OPD Fee</th>
                <th>Status</th>
                {isAdmin && <th className="text-right">Action</th>}
              </tr>
            </thead>
            <tbody>
              {doctors.map((doc) => (
                <tr key={doc._id}>
                  <td>
                    <div className="font-semibold">{doc.name}</div>
                    <div className="text-xs text-light">{doc.specialization}</div>
                  </td>
                  <td>
                    <span className="badge badge-blue">{doc.department?.name}</span>
                  </td>
                  <td className="text-sm">{doc.qualification}</td>
                  <td>{doc.experienceYears} yrs</td>
                  <td className="font-semibold">₹{doc.consultationFee}</td>
                  <td>
                    <span
                      className={`badge ${
                        doc.status === 'Available'
                          ? 'badge-green'
                          : doc.status === 'In Surgery'
                            ? 'badge-purple'
                            : 'badge-amber'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="text-right">
                      <button className="btn btn-outline btn-sm" onClick={() => toggleStatus(doc)}>
                        Toggle Leave
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={docModal} onClose={() => setDocModal(false)} title="Add Consultant Doctor">
        <form onSubmit={handleAddDoctor} className="form-grid">
          <div className="form-group">
            <label className="form-label">Doctor Name *</label>
            <input
              className="form-control"
              required
              placeholder="Dr. ..."
              value={docForm.name}
              onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              className="form-control"
              required
              value={docForm.email}
              onChange={(e) => setDocForm({ ...docForm, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Phone *</label>
            <input
              className="form-control"
              required
              value={docForm.phone}
              onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Department *</label>
            <select
              className="form-control"
              value={docForm.department}
              onChange={(e) => setDocForm({ ...docForm, department: e.target.value })}
            >
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Specialization *</label>
            <input
              className="form-control"
              required
              value={docForm.specialization}
              onChange={(e) => setDocForm({ ...docForm, specialization: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Qualification *</label>
            <input
              className="form-control"
              required
              value={docForm.qualification}
              onChange={(e) => setDocForm({ ...docForm, qualification: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Experience (Years)</label>
            <input
              type="number"
              className="form-control"
              value={docForm.experienceYears}
              onChange={(e) => setDocForm({ ...docForm, experienceYears: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Consultation Fee (₹)</label>
            <input
              type="number"
              className="form-control"
              value={docForm.consultationFee}
              onChange={(e) => setDocForm({ ...docForm, consultationFee: e.target.value })}
            />
          </div>
          <div className="form-group full flex justify-end gap-2 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setDocModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Doctor
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={deptModal} onClose={() => setDeptModal(false)} title="Create Department">
        <form onSubmit={handleAddDept} className="form-grid">
          <div className="form-group">
            <label className="form-label">Department Name *</label>
            <input
              className="form-control"
              required
              value={deptForm.name}
              onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Code *</label>
            <input
              className="form-control"
              required
              placeholder="e.g. ENDO"
              value={deptForm.code}
              onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Floor / Wing</label>
            <input
              className="form-control"
              value={deptForm.floor}
              onChange={(e) => setDeptForm({ ...deptForm, floor: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Head Doctor</label>
            <input
              className="form-control"
              value={deptForm.headDoctorName}
              onChange={(e) => setDeptForm({ ...deptForm, headDoctorName: e.target.value })}
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              value={deptForm.description}
              onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
            />
          </div>
          <div className="form-group full flex justify-end gap-2">
            <button type="button" className="btn btn-outline" onClick={() => setDeptModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Department
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
