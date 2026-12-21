import { useState } from 'react';
import { PICKUP_TIME_OPTIONS } from '@/constants';

interface PickupTimeModalProps {
  orderCode: string;
  submitting?: boolean;
  onCancel: () => void;
  onConfirm: (minutes: number) => void;
}

/**
 * Step 2 of the simplified staff order workflow:
 * After clicking "Accept Order", staff picks an estimated pickup time.
 */
export default function PickupTimeModal({
  orderCode,
  submitting = false,
  onCancel,
  onConfirm,
}: PickupTimeModalProps) {
  const [selected, setSelected] = useState<number>(10);
  const [custom, setCustom] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = () => {
    const minutes = custom.trim() ? Number(custom.trim()) : selected;
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) {
      setError('Enter a valid time between 1 and 180 minutes.');
      return;
    }
    setError(null);
    onConfirm(Math.round(minutes));
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onCancel();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 600,
        background: 'rgba(4,6,12,0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Set estimated pickup time"
        style={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 20,
          background: '#10131D',
          border: '1px solid rgba(255,255,255,0.1)',
          padding: '1.5rem',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
        }}
      >
        <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10D98A', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>
          Step 2 · Set Pickup Time
        </p>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#F8FAFC', margin: '0.3rem 0 0.2rem' }}>
          Accept Order {orderCode}
        </h3>
        <p style={{ fontSize: '0.88rem', color: '#94A3B8', margin: '0 0 1.25rem' }}>
          Select when the student can pick up this order.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
          {PICKUP_TIME_OPTIONS.map((mins) => {
            const active = !custom.trim() && selected === mins;
            return (
              <button
                key={mins}
                type="button"
                onClick={() => {
                  setSelected(mins);
                  setCustom('');
                  setError(null);
                }}
                style={{
                  padding: '0.75rem 0.25rem',
                  borderRadius: 12,
                  border: active ? '1px solid #10D98A' : '1px solid rgba(255,255,255,0.12)',
                  background: active ? 'rgba(16,217,138,0.16)' : 'rgba(255,255,255,0.04)',
                  color: active ? '#10D98A' : '#E2E8F0',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                {mins} min
              </button>
            );
          })}
        </div>

        <label style={{ display: 'block', fontSize: '0.78rem', color: '#94A3B8', marginBottom: '0.35rem' }}>
          Or enter custom minutes
        </label>
        <input
          type="number"
          min={1}
          max={180}
          value={custom}
          onChange={(e) => {
            setCustom(e.target.value);
            setError(null);
          }}
          placeholder="e.g. 25"
          style={{
            width: '100%',
            padding: '0.75rem 0.9rem',
            borderRadius: 12,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#F8FAFC',
            fontSize: '0.95rem',
            outline: 'none',
            marginBottom: error ? '0.5rem' : '1.25rem',
          }}
        />

        {error && (
          <p style={{ color: '#FCA5A5', fontSize: '0.82rem', margin: '0 0 1rem' }}>{error}</p>
        )}

        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            style={{
              flex: 1,
              padding: '0.75rem',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'transparent',
              color: '#CBD5E1',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirm}
            style={{
              flex: 2,
              padding: '0.75rem',
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #10D98A, #0CBF78)',
              color: '#04120C',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {submitting ? 'Accepting…' : 'Confirm & Notify Student'}
          </button>
        </div>
      </div>
    </div>
  );
}
