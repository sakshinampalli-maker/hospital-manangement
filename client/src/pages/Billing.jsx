import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Printer, CreditCard } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import PrintModal from '../components/PrintModal';
import { useToast } from '../components/Toast';

export default function Billing() {
  const { showToast } = useToast();

  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [patientId, setPatientId] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [items, setItems] = useState([
    { description: 'OPD Specialist Consultation', category: 'Consultation', qty: 1, unitPrice: 800 },
  ]);

  const [payModal, setPayModal] = useState(null);
  const [payForm, setPayForm] = useState({ amount: 0, paymentMethod: 'UPI' });
  const [printInv, setPrintInv] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      const [invRes, patRes] = await Promise.all([
        api.get('/billing/invoices'),
        api.get('/patients'),
      ]);
      setInvoices(invRes.data.invoices || []);
      setPatients(patRes.data.patients || []);
    } catch {
      showToast('Failed to load billing records', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const subtotal = items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.unitPrice) || 0), 0);
  const grandTotal = Math.max(0, subtotal - (Number(discount) || 0));

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      await api.post('/billing/invoices', {
        patient: patientId,
        items,
        discount: Number(discount) || 0,
        paidAmount: Number(paidAmount) || 0,
        paymentMethod: Number(paidAmount) > 0 ? paymentMethod : 'Unpaid',
      });
      showToast('Invoice generated!', 'success');
      setCreateOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create invoice', 'error');
    }
  };

  const openPay = (inv) => {
    setPayModal(inv);
    setPayForm({ amount: Math.max(0, inv.grandTotal - inv.paidAmount), paymentMethod: 'UPI' });
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/billing/invoices/${payModal._id}/pay`, payForm);
      showToast('Payment recorded!', 'success');
      setPayModal(null);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment failed', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Billing, Invoices & Payments</h1>
          <p className="page-subtitle">Generate itemized OPD/IPD invoices, collect payments & print receipts</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
          <Plus size={16} /> New Invoice
        </button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Patient</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Method</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => {
                const balance = Math.max(0, inv.grandTotal - inv.paidAmount);
                return (
                  <tr key={inv._id}>
                    <td>
                      <span className="badge badge-gray">{inv.invoiceNumber}</span>
                    </td>
                    <td>
                      <div className="font-semibold">{inv.patient?.name}</div>
                      <div className="text-xs text-light">{inv.patient?.uhid}</div>
                    </td>
                    <td className="font-semibold">₹{inv.grandTotal.toLocaleString('en-IN')}</td>
                    <td>₹{inv.paidAmount.toLocaleString('en-IN')}</td>
                    <td className="font-semibold" style={{ color: balance > 0 ? '#b91c1c' : '#15803d' }}>
                      ₹{balance.toLocaleString('en-IN')}
                    </td>
                    <td>{inv.paymentMethod}</td>
                    <td>
                      <span
                        className={`badge ${
                          inv.status === 'Paid' ? 'badge-green' : inv.status === 'Partial' ? 'badge-amber' : 'badge-red'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-2">
                        {inv.status !== 'Paid' && (
                          <button className="btn btn-primary btn-sm" onClick={() => openPay(inv)}>
                            <CreditCard size={13} /> Collect
                          </button>
                        )}
                        <button className="btn btn-outline btn-sm" onClick={() => setPrintInv(inv)}>
                          <Printer size={13} /> Receipt
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Generate Itemized Invoice" large>
        <form onSubmit={handleCreateInvoice} className="flex-col gap-3">
          <div className="form-group">
            <label className="form-label">Patient *</label>
            <select className="form-control" required value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              <option value="">Choose patient...</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id}>{p.name} ({p.uhid})</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="form-label">Charge Line Items</label>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setItems((p) => [...p, { description: '', category: 'Other', qty: 1, unitPrice: 0 }])}
              >
                <Plus size={14} /> Add Line
              </button>
            </div>
            {items.map((it, idx) => (
              <div key={idx} className="flex gap-2 mb-2 items-center flex-wrap">
                <input
                  className="form-control"
                  style={{ flex: 2.5 }}
                  required
                  placeholder="Charge description"
                  value={it.description}
                  onChange={(e) =>
                    setItems((p) => p.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r)))
                  }
                />
                <select
                  className="form-control"
                  style={{ flex: 1.2 }}
                  value={it.category}
                  onChange={(e) =>
                    setItems((p) => p.map((r, i) => (i === idx ? { ...r, category: e.target.value } : r)))
                  }
                >
                  {['Consultation', 'Ward/Bed', 'Lab Test', 'Pharmacy', 'Procedure', 'Other'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="number"
                  className="form-control"
                  style={{ width: 70 }}
                  min={1}
                  value={it.qty}
                  onChange={(e) =>
                    setItems((p) => p.map((r, i) => (i === idx ? { ...r, qty: Number(e.target.value) } : r)))
                  }
                />
                <input
                  type="number"
                  className="form-control"
                  style={{ width: 110 }}
                  min={0}
                  value={it.unitPrice}
                  onChange={(e) =>
                    setItems((p) => p.map((r, i) => (i === idx ? { ...r, unitPrice: Number(e.target.value) } : r)))
                  }
                />
                {items.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} color="#b91c1c" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">Discount (₹)</label>
              <input type="number" className="form-control" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Amount Collected Now (₹)</label>
              <input type="number" className="form-control" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Mode</label>
              <select className="form-control" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option>Cash</option>
                <option>UPI</option>
                <option>Card</option>
                <option>Insurance</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between items-center mt-2 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
            <strong>Grand Total: ₹{grandTotal.toLocaleString('en-IN')}</strong>
            <div className="flex gap-2">
              <button type="button" className="btn btn-outline" onClick={() => setCreateOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Invoice</button>
            </div>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(payModal)} onClose={() => setPayModal(null)} title={`Collect Payment — ${payModal?.invoiceNumber || ''}`}>
        <form onSubmit={handleRecordPayment} className="flex-col gap-3">
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input type="number" className="form-control" required min={1} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })} />
          </div>
          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <select className="form-control" value={payForm.paymentMethod} onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}>
              <option>UPI</option>
              <option>Cash</option>
              <option>Card</option>
              <option>Insurance</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-outline" onClick={() => setPayModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Record Payment</button>
          </div>
        </form>
      </Modal>

      <PrintModal isOpen={Boolean(printInv)} onClose={() => setPrintInv(null)} title={`Tax Invoice / Receipt — ${printInv?.invoiceNumber || ''}`}>
        {printInv && (
          <div>
            <div className="flex justify-between mb-3">
              <div>
                <div><strong>Billed To:</strong> {printInv.patient?.name} ({printInv.patient?.uhid})</div>
                <div className="text-sm text-muted">Phone: {printInv.patient?.phone}</div>
              </div>
              <div className="text-right">
                <div><strong>Invoice #:</strong> {printInv.invoiceNumber}</div>
                <div className="text-sm text-muted">Status: {printInv.status} ({printInv.paymentMethod})</div>
              </div>
            </div>
            <table className="table mb-3">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {printInv.items.map((it, idx) => (
                  <tr key={idx}>
                    <td>{it.description}</td>
                    <td>{it.category}</td>
                    <td>{it.qty}</td>
                    <td>₹{it.unitPrice}</td>
                    <td className="text-right">₹{it.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-right">
              <div>Subtotal: ₹{printInv.subtotal}</div>
              <div>Discount: ₹{printInv.discount}</div>
              <div style={{ fontSize: 17, fontWeight: 800 }}>Grand Total: ₹{printInv.grandTotal}</div>
              <div>Paid: ₹{printInv.paidAmount} • Balance: ₹{Math.max(0, printInv.grandTotal - printInv.paidAmount)}</div>
            </div>
          </div>
        )}
      </PrintModal>
    </div>
  );
}
