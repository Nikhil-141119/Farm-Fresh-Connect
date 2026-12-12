import { useCart } from '../context/CartContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const { toastMessage, setToastMessage } = useCart();

  if (!toastMessage) return null;

  const isSuccess = toastMessage.type === 'success';
  const isError = toastMessage.type === 'error';

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 18px',
        background: isSuccess ? '#052e16' : isError ? '#450a0a' : '#0f172a',
        color: '#ffffff',
        borderRadius: '14px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
        border: `1px solid ${isSuccess ? 'rgba(74, 222, 128, 0.3)' : isError ? 'rgba(248, 113, 113, 0.3)' : 'rgba(255, 255, 255, 0.15)'}`,
        animation: 'fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        maxWidth: '380px'
      }}
    >
      {isSuccess && <CheckCircle2 size={20} color="#4ade80" />}
      {isError && <AlertCircle size={20} color="#f87171" />}
      {!isSuccess && !isError && <Info size={20} color="#38bdf8" />}

      <span style={{ fontSize: '0.9rem', fontWeight: 500, flex: 1 }}>
        {toastMessage.message}
      </span>

      <button
        onClick={() => setToastMessage(null)}
        style={{ color: '#94a3b8', display: 'flex', alignItems: 'center' }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
