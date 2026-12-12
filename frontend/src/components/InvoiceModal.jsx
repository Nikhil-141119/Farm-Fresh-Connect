import { useState, useEffect } from 'react';
import { orderApi } from '../api';
import { X, Printer, Download, Sprout, CheckCircle2, ShieldCheck, MapPin } from 'lucide-react';

export default function InvoiceModal({ orderId, onClose }) {
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadInvoice() {
      if (!orderId) return;
      setLoading(true);
      try {
        const res = await orderApi.getInvoice(orderId);
        if (res?.invoice) {
          setInvoice(res.invoice);
        } else {
          setError('Invoice details could not be generated');
        }
      } catch (err) {
        setError(err.message || 'Failed to load invoice');
      } finally {
        setLoading(false);
      }
    }
    loadInvoice();
  }, [orderId]);

  if (!orderId) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="invoice-modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1300,
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
        animation: 'fadeIn 0.2s ease forwards'
      }}
      onClick={onClose}
    >
      <div
        className="invoice-printable-container"
        style={{
          background: '#ffffff',
          color: '#0f172a',
          borderRadius: '24px',
          width: '100%',
          maxWidth: '780px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          overflow: 'hidden',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden in print) */}
        <div
          className="no-print"
          style={{
            padding: '1rem 1.75rem',
            background: '#f8fafc',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Tax Invoice & Billing Receipt
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={handlePrint}
              className="btn btn-primary btn-sm"
              style={{ gap: '6px' }}
            >
              <Printer size={15} /> Print / Save PDF
            </button>
            <button
              onClick={onClose}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#e2e8f0',
                color: '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Invoice Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '2rem 2.5rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#64748b' }}>
              <div style={{ animation: 'pulseGlow 1.5s infinite' }}>Generating billing invoice...</div>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#dc2626' }}>
              {error}
            </div>
          ) : invoice ? (
            <div>
              {/* Header: Company & Invoice Meta */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', borderBottom: '2px solid #16a34a', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#16a34a', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Sprout size={20} />
                    </div>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>
                      Farm<span style={{ color: '#16a34a' }}>Fresh</span> Connect
                    </div>
                  </div>
                  <div style={{ fontSize: '0.785rem', color: '#64748b', lineHeight: 1.4 }}>
                    {invoice.company?.address}<br />
                    {invoice.company?.regNo} · Support: {invoice.company?.supportEmail}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#15803d' }}>
                    {invoice.invoiceNumber}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                    Order ID: #{String(invoice.orderId).slice(-6).toUpperCase()}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    Date: {new Date(invoice.invoiceDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <div style={{ marginTop: '6px' }}>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: '9999px',
                        fontSize: '0.725rem',
                        fontWeight: 700,
                        background: invoice.billing.paymentStatus === 'completed' ? '#dcfce7' : '#fef3c7',
                        color: invoice.billing.paymentStatus === 'completed' ? '#15803d' : '#b45309'
                      }}
                    >
                      {invoice.billing.paymentStatus === 'completed' ? 'PAID IN FULL' : 'PAYMENT DUE ON DELIVERY'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Addresses Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '1.75rem', background: '#f8fafc', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>
                    Billed & Shipped To:
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a' }}>
                    {invoice.customer.name}
                  </div>
                  <div style={{ fontSize: '0.825rem', color: '#475569', marginTop: '3px', lineHeight: 1.4 }}>
                    {invoice.customer.shippingAddress?.street}, {invoice.customer.shippingAddress?.city}<br />
                    {invoice.customer.shippingAddress?.state} - {invoice.customer.shippingAddress?.pincode}<br />
                    Phone: {invoice.customer.phone}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>
                    Payment & Dispatch Method:
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#0f172a', fontWeight: 600 }}>
                    Method: <strong>{invoice.billing.paymentMethod}</strong>
                  </div>
                  <div style={{ fontSize: '0.825rem', color: '#475569', marginTop: '3px' }}>
                    Delivery Mode: Fresh Cold-Transit Electric Fleet
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.785rem', color: '#16a34a', fontWeight: 600, marginTop: '4px' }}>
                    <ShieldCheck size={14} /> 100% Quality Verified Batch
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#334155' }}>Produce Item</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#334155' }}>Grower Farm</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#334155' }}>Qty</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: '#334155' }}>Rate</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: '#334155' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px', fontWeight: 600, color: '#0f172a' }}>{item.name}</td>
                      <td style={{ padding: '12px', color: '#64748b', fontSize: '0.8rem' }}>{item.farmerName}</td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#334155' }}>{item.quantity} {item.unit}</td>
                      <td style={{ padding: '12px', textAlign: 'right', color: '#64748b' }}>₹{item.price}</td>
                      <td style={{ padding: '12px', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>₹{item.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Financial Calculation Summary */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
                <div style={{ width: '280px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                    <span>Produce Subtotal:</span>
                    <span style={{ fontWeight: 600, color: '#0f172a' }}>₹{invoice.billing.subtotal}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                    <span>Farm Dispatch Fee:</span>
                    <span style={{ fontWeight: 600, color: invoice.billing.deliveryFee === 0 ? '#16a34a' : '#0f172a' }}>
                      {invoice.billing.deliveryFee === 0 ? 'FREE' : `₹${invoice.billing.deliveryFee}`}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                    <span>Taxes (Agricultural Goods):</span>
                    <span style={{ fontWeight: 600, color: '#16a34a' }}>₹0 (0% Exempt)</span>
                  </div>

                  <div style={{ height: '1px', background: '#cbd5e1', margin: '4px 0' }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 800, color: '#15803d' }}>
                    <span>Total Paid / Due:</span>
                    <span>₹{invoice.billing.grandTotal}</span>
                  </div>
                </div>
              </div>

              {/* Bottom Note */}
              <div style={{ padding: '1rem', borderRadius: '12px', background: '#f0fdf4', border: '1px dashed #86efac', textAlign: 'center', fontSize: '0.785rem', color: '#166534', lineHeight: 1.5 }}>
                🌾 <strong>Fair Trade Pledge:</strong> 100% of the produce price goes directly to your local farmer without intermediary cuts. Thank you for making direct Indian agriculture sustainable!
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

