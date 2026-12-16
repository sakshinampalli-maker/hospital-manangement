import React, { useCallback, useEffect, useState } from 'react';
import { Plus, PackagePlus, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export default function Pharmacy() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [medicines, setMedicines] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    genericName: '',
    category: 'Tablet',
    batchNumber: '',
    expiryDate: '2028-06-30',
    stock: 100,
    minStock: 25,
    unitPrice: 15,
    manufacturer: '',
  });

  const loadAll = useCallback(async () => {
    try {
      const [medRes, rxRes] = await Promise.all([
        api.get('/clinical/medicines'),
        api.get('/clinical/prescriptions'),
      ]);
      setMedicines(medRes.data.medicines || []);
      setPrescriptions(rxRes.data.prescriptions || []);
    } catch {
      showToast('Failed to load pharmacy inventory', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAddMed = async (e) => {
    e.preventDefault();
    try {
      await api.post('/clinical/medicines', form);
      showToast('Medicine added to inventory', 'success');
      setAddOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add medicine', 'error');
    }
  };

  const handleRestock = async (med) => {
    try {
      await api.patch(`/clinical/medicines/${med._id}/restock`, { amount: 50 });
      showToast(`Restocked +50 units of ${med.name}`, 'success');
      loadAll();
    } catch {
      showToast('Restock failed', 'error');
    }
  };

  const handleDispense = async (rxId) => {
    try {
      await api.patch(`/clinical/prescriptions/${rxId}/dispense`);
      showToast('Prescription dispensed & stock deducted', 'success');
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Dispense failed', 'error');
    }
  };

  const canManage = ['admin', 'receptionist'].includes(user?.role);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Pharmacy Inventory & Dispensing</h1>
          <p className="page-subtitle">Track medicine batches, expiry dates, low-stock alerts & Rx fulfillment</p>
        </div>
        {canManage && (
          <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add Medicine
          </button>
        )}
      </div>

      <div className="card mb-4">
        <div className="card-header">
          <h3 className="card-title">Medicine Stock ({medicines.length} SKUs)</h3>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Category</th>
                <th>Batch / Expiry</th>
                <th>Unit Price</th>
                <th>Stock Level</th>
                {canManage && <th className="text-right">Action</th>}
              </tr>
            </thead>
            <tbody>
              {medicines.map((m) => {
                const isLow = m.stock <= m.minStock;
                return (
                  <tr key={m._id}>
                    <td>
                      <div className="font-semibold">{m.name}</div>
                      <div className="text-xs text-light">
                        {m.genericName} • {m.manufacturer}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-gray">{m.category}</span>
                    </td>
                    <td className="text-sm">
                      <div>{m.batchNumber}</div>
                      <div className="text-xs text-light">Exp: {m.expiryDate}</div>
                    </td>
                    <td className="font-semibold">₹{m.unitPrice}</td>
                    <td>
                      <span className={`badge ${isLow ? 'badge-red' : 'badge-green'}`}>
                        {m.stock} units {isLow ? '(Low Stock)' : ''}
                      </span>
                    </td>
                    {canManage && (
                      <td className="text-right">
                        <button className="btn btn-outline btn-sm" onClick={() => handleRestock(m)}>
                          <PackagePlus size={14} /> +50 Units
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Prescription Dispensing Queue</h3>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Rx Code</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Medications</th>
                <th>Status</th>
                {canManage && <th className="text-right">Action</th>}
              </tr>
            </thead>
            <tbody>
              {prescriptions.map((rx) => (
                <tr key={rx._id}>
                  <td>
                    <span className="badge badge-teal">{rx.rxCode}</span>
                  </td>
                  <td>
                    <div className="font-semibold">{rx.patient?.name}</div>
                    <div className="text-xs text-light">{rx.patient?.uhid}</div>
                  </td>
                  <td className="text-sm">{rx.doctor?.name}</td>
                  <td className="text-sm">{rx.medicines.map((m) => m.name).join(', ')}</td>
                  <td>
                    <span className={`badge ${rx.dispensed ? 'badge-green' : 'badge-amber'}`}>
                      {rx.dispensed ? 'Dispensed' : 'Pending Dispense'}
                    </span>
                  </td>
                  {canManage && (
                    <td className="text-right">
                      {!rx.dispensed && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleDispense(rx._id)}>
                          <CheckCircle2 size={14} /> Dispense
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Pharmacy Medicine">
        <form onSubmit={handleAddMed} className="form-grid">
          <div className="form-group">
            <label className="form-label">Brand / Medicine Name *</label>
            <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Generic Name</label>
            <input className="form-control" value={form.genericName} onChange={(e) => setForm({ ...form, genericName: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'IV Fluid', 'Inhaler'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Batch Number *</label>
            <input className="form-control" required value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Expiry Date *</label>
            <input type="date" className="form-control" required value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Opening Stock *</label>
            <input type="number" className="form-control" required value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
          </div>
          <div className="form-group">
            <label className="form-label">Unit Price (₹) *</label>
            <input type="number" className="form-control" required value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: Number(e.target.value) })} />
          </div>
          <div className="form-group">
            <label className="form-label">Manufacturer</label>
            <input className="form-control" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
          </div>
          <div className="form-group full flex justify-end gap-2 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Add to Inventory
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
