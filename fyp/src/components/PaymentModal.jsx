import React, { useState } from 'react';

export default function PaymentModal({ open, course, onClose, onConfirm }) {
  const [processing, setProcessing] = useState(false);
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');

  if (!open) return null;

  const handlePay = async () => {
    setProcessing(true);
    try {
      // Simulate network/payment delay
      await new Promise((res) => setTimeout(res, 900));
      await onConfirm();
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60 }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)'
        }}
        onClick={onClose}
      />

      <div style={{
        position: 'relative',
        width: '420px',
        margin: '6% auto',
        background: '#fff',
        borderRadius: 8,
        padding: '1.25rem',
        boxShadow: '0 8px 24px rgba(2,6,23,0.2)'
      }}>
        <h3 style={{ margin: 0 }}>{course?.course_title || 'Confirm Registration'}</h3>
        <p style={{ color: '#475569', marginTop: '0.5rem' }}>{course?.description || ''}</p>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexDirection: 'column' }}>
          <input placeholder="Name on card" value={cardName} onChange={(e) => setCardName(e.target.value)} />
          <input placeholder="Card number (test)" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
          <button className="btn" onClick={onClose} disabled={processing}>Cancel</button>
          <button className="btn btn-primary" onClick={handlePay} disabled={processing}>
            {processing ? 'Processing…' : 'Pay & Register'}
          </button>
        </div>
      </div>
    </div>
  );
}
