import React from 'react';
import { Printer } from 'lucide-react';
import Modal from './Modal';

export default function PrintModal({ isOpen, onClose, title, children }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      large
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>
            Close
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={16} /> Print / Save PDF
          </button>
        </>
      }
    >
      <div id="print-area" className="print-sheet">
        <div
          className="flex justify-between items-center pb-3 mb-4"
          style={{ borderBottom: '2px solid #0f766e', paddingBottom: 14 }}
        >
          <div>
            <h2 style={{ margin: 0, color: '#0f766e' }}>ArogyaCare Multi-Specialty Hospital</h2>
            <div className="text-sm text-muted">
              NABH Accredited • 24x7 Emergency & Trauma Care • +91 20 4000 9999
            </div>
          </div>
          <div className="text-right text-sm text-muted">
            <div>info@arogyacare.in</div>
            <div>Pune, Maharashtra</div>
          </div>
        </div>
        {children}
      </div>
    </Modal>
  );
}
