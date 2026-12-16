import React, { useCallback, useEffect, useState } from 'react';
import { FlaskConical, Printer, Plus } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import PrintModal from '../components/PrintModal';
import { useToast } from '../components/Toast';

export default function Laboratory() {
  const { showToast } = useToast();

  const [labs, setLabs] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({
    patient: '',
    doctor: '',
    testName: '',
    category: 'Biochemistry',
    normalRange: '',
    price: 550,
  });

  const [resultModal, setResultModal] = useState(null);
  const [resultForm, setResultForm] = useState({ resultValue: '', unit: '', remarks: '' });
  const [printLab, setPrintLab] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      const [labRes, patRes, docRes] = await Promise.all([
        api.get('/clinical/labs'),
        api.get('/patients'),
        api.get('/doctors'),
      ]);
      setLabs(labRes.data.labTests || []);
      setPatients(patRes.data.patients || []);
      setDoctors(docRes.data.doctors || []);
    } catch {
      showToast('Failed to load laboratory orders', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      await api.post('/clinical/labs', orderForm);
      showToast('Lab test ordered', 'success');
      setNewOrderOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to order test', 'error');
    }
  };

  const markCollected = async (id) => {
    try {
      await api.patch(`/clinical/labs/${id}`, { status: 'Sample Collected' });
      showToast('Marked as Sample Collected', 'info');
      loadAll();
    } catch {
      showToast('Update failed', 'error');
    }
  };

  const openResult = (lab) => {
    setResultModal(lab);
    setResultForm({
      resultValue: lab.resultValue || '',
      unit: lab.unit || '',
      remarks: lab.remarks || '',
    });
  };

  const submitResult = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/clinical/labs/${resultModal._id}`, {
        ...resultForm,
        status: 'Completed',
      });
      showToast('Lab report published!', 'success');
      setResultModal(null);
      loadAll();
    } catch {
      showToast('Failed to save result', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Diagnostics & Pathology Laboratory</h1>
          <p className="page-subtitle">Manage diagnostic orders, sample collection & verified lab reports</p>
        </div>
        <button className="btn btn-primary" onClick={() => setNewOrderOpen(true)}>
          <Plus size={16} /> Order Lab Test
        </button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Patient</th>
                <th>Test / Category</th>
                <th>Ordered By</th>
                <th>Status</th>
                <th>Result</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {labs.map((l) => (
                <tr key={l._id}>
                  <td>
                    <span className="badge badge-gray">{l.orderCode}</span>
                  </td>
                  <td>
                    <div className="font-semibold">{l.patient?.name}</div>
                    <div className="text-xs text-light">{l.patient?.uhid}</div>
                  </td>
                  <td>
                    <div className="font-semibold">{l.testName}</div>
                    <div className="text-xs text-light">{l.category} • ₹{l.price}</div>
                  </td>
                  <td className="text-sm">{l.doctor?.name}</td>
                  <td>
                    <span
                      className={`badge ${
                        l.status === 'Completed'
                          ? 'badge-green'
                          : l.status === 'Sample Collected'
                            ? 'badge-blue'
                            : 'badge-amber'
                      }`}
                    >
                      {l.status}
                    </span>
                  </td>
                  <td className="text-sm">
                    {l.resultValue ? `${l.resultValue} ${l.unit}` : 'Pending'}
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-2">
                      {l.status === 'Pending' && (
                        <button className="btn btn-outline btn-sm" onClick={() => markCollected(l._id)}>
                          Collect Sample
                        </button>
                      )}
                      {l.status !== 'Completed' ? (
                        <button className="btn btn-primary btn-sm" onClick={() => openResult(l)}>
                          <FlaskConical size={14} /> Enter Result
                        </button>
                      ) : (
                        <button className="btn btn-outline btn-sm" onClick={() => setPrintLab(l)}>
                          <Printer size={14} /> Report
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={newOrderOpen} onClose={() => setNewOrderOpen(false)} title="Order Diagnostic Test">
        <form onSubmit={handleCreateOrder} className="form-grid">
          <div className="form-group">
            <label className="form-label">Patient *</label>
            <select className="form-control" required value={orderForm.patient} onChange={(e) => setOrderForm({ ...orderForm, patient: e.target.value })}>
              <option value="">Choose patient...</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id}>{p.name} ({p.uhid})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Referring Doctor *</label>
            <select className="form-control" required value={orderForm.doctor} onChange={(e) => setOrderForm({ ...orderForm, doctor: e.target.value })}>
              <option value="">Choose doctor...</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Test Name *</label>
            <input className="form-control" required value={orderForm.testName} onChange={(e) => setOrderForm({ ...orderForm, testName: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-control" value={orderForm.category} onChange={(e) => setOrderForm({ ...orderForm, category: e.target.value })}>
              {['Hematology', 'Biochemistry', 'Radiology', 'Microbiology', 'Cardiology', 'Pathology'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Reference Range</label>
            <input className="form-control" value={orderForm.normalRange} onChange={(e) => setOrderForm({ ...orderForm, normalRange: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Price (₹)</label>
            <input type="number" className="form-control" value={orderForm.price} onChange={(e) => setOrderForm({ ...orderForm, price: Number(e.target.value) })} />
          </div>
          <div className="form-group full flex justify-end gap-2 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setNewOrderOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Order</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(resultModal)} onClose={() => setResultModal(null)} title={`Publish Lab Result — ${resultModal?.testName || ''}`}>
        <form onSubmit={submitResult} className="flex-col gap-3">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Observed Value *</label>
              <input className="form-control" required value={resultForm.resultValue} onChange={(e) => setResultForm({ ...resultForm, resultValue: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Unit</label>
              <input className="form-control" placeholder="e.g. mg/dL, %" value={resultForm.unit} onChange={(e) => setResultForm({ ...resultForm, unit: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Pathologist Remarks</label>
            <textarea className="form-control" value={resultForm.remarks} onChange={(e) => setResultForm({ ...resultForm, remarks: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-outline" onClick={() => setResultModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Publish Report</button>
          </div>
        </form>
      </Modal>

      <PrintModal isOpen={Boolean(printLab)} onClose={() => setPrintLab(null)} title={`Diagnostic Report — ${printLab?.orderCode || ''}`}>
        {printLab && (
          <div>
            <div className="flex justify-between mb-3">
              <div>
                <div><strong>Patient:</strong> {printLab.patient?.name} ({printLab.patient?.uhid})</div>
                <div className="text-sm text-muted">Age/Gender: {printLab.patient?.age} / {printLab.patient?.gender}</div>
              </div>
              <div className="text-right">
                <div><strong>Report ID:</strong> {printLab.orderCode}</div>
                <div className="text-sm text-muted">Referred by: {printLab.doctor?.name}</div>
              </div>
            </div>
            <table className="table mb-3">
              <thead>
                <tr>
                  <th>Investigation</th>
                  <th>Observed Result</th>
                  <th>Normal Range</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-semibold">{printLab.testName}</td>
                  <td className="font-bold">{printLab.resultValue} {printLab.unit}</td>
                  <td>{printLab.normalRange}</td>
                </tr>
              </tbody>
            </table>
            {printLab.remarks && <div className="text-sm"><strong>Remarks:</strong> {printLab.remarks}</div>}
          </div>
        )}
      </PrintModal>
    </div>
  );
}
