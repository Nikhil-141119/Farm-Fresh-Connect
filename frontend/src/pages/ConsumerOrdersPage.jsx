import { useState, useEffect } from 'react';
import { orderApi } from '../api';
import { useAuth } from '../context/AuthContext';
import InvoiceModal from '../components/InvoiceModal';
import LiveOrderTrackingModal from '../components/LiveOrderTrackingModal';
import ProduceDetailsModal from '../components/ProduceDetailsModal';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  AlertCircle,
  MapPin,
  Sprout,
  ArrowRight,
  Receipt,
  Navigation,
  Star,
  DollarSign,
  ShoppingBag
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ConsumerOrdersPage() {
  const { isAuthenticated, openAuthModal } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedInvoiceOrderId, setSelectedInvoiceOrderId] = useState(null);
  const [selectedTrackingOrderId, setSelectedTrackingOrderId] = useState(null);
  const [reviewProduce, setReviewProduce] = useState(null);

  const fetchOrders = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    try {
      const res = await orderApi.getMyOrders();
      setOrders(res.orders || []);
    } catch (err) {
      console.error('Failed to load orders:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center', maxWidth: '520px' }}>
        <Package size={52} color="#94a3b8" style={{ margin: '0 auto 1.25rem' }} />
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
          Track Your Farm Deliveries
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          Please sign in to view your orders, live harvest dispatch updates, and invoices.
        </p>
        <button onClick={() => openAuthModal('login', 'user')} className="btn btn-primary">
          Sign In to Your Account
        </button>
      </div>
    );
  }

  // Calculate billing metrics
  const totalLifetimeSpend = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const deliveredCount = orders.filter((o) => o.orderStatus === 'delivered').length;
  const activeCount = orders.filter((o) => o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled').length;

  const getStatusBadge = (status) => {
    const map = {
      placed: { text: 'Order Placed', bg: '#f1f5f9', color: '#475569' },
      confirmed: { text: 'Farmer Confirmed', bg: '#e0f2fe', color: '#0369a1' },
      harvesting: { text: 'Harvesting from Field', bg: '#fef3c7', color: '#b45309' },
      out_for_delivery: { text: 'Out for Delivery', bg: '#ede9fe', color: '#6d28d9' },
      delivered: { text: 'Freshly Delivered', bg: '#dcfce7', color: '#15803d' },
      cancelled: { text: 'Order Cancelled', bg: '#fee2e2', color: '#b91c1c' }
    };
    const s = map[status] || map.placed;
    return (
      <span
        style={{
          background: s.bg,
          color: s.color,
          padding: '4px 12px',
          borderRadius: '9999px',
          fontSize: '0.75rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px'
        }}
      >
        {status === 'out_for_delivery' && (
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#8b5cf6', animation: 'pulseGlow 1.5s infinite' }} />
        )}
        {s.text}
      </span>
    );
  };

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem', maxWidth: '920px' }}>
      {/* Title & Client Billing Summary */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.1rem', fontWeight: 800, marginBottom: '6px' }}>
          My Harvest Orders & Invoices
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Track live dispatch telemetry, download tax invoices, and rate freshly harvested produce.
        </p>

        {/* Client Billing Metrics Cards */}
        {orders.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
              marginTop: '1.5rem'
            }}
          >
            <div style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '18px', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Farm Investment
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#16a34a', marginTop: '2px' }}>
                ₹{totalLifetimeSpend}
              </div>
              <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>100% direct grower compensation</span>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '18px', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                Active Field Dispatches
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: activeCount > 0 ? '#0284c7' : 'var(--text-main)', marginTop: '2px' }}>
                {activeCount} {activeCount === 1 ? 'Batch' : 'Batches'}
              </div>
              <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>En route or field harvesting</span>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '18px', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                Completed Deliveries
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#15803d', marginTop: '2px' }}>
                {deliveredCount}
              </div>
              <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Enjoyed fresh by your household</span>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {[1, 2].map((n) => (
            <div
              key={n}
              style={{
                background: 'var(--bg-card)',
                borderRadius: '20px',
                height: '180px',
                border: '1px solid var(--border-subtle)',
                animation: 'pulseGlow 1.5s infinite ease-in-out'
              }}
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div
          style={{
            background: 'var(--bg-card)',
            borderRadius: '24px',
            padding: '4rem 2rem',
            textAlign: 'center',
            border: '1px dashed var(--border-subtle)'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: '#f0fdf4',
              color: '#16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem'
            }}
          >
            <Package size={32} />
          </div>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '8px' }}>
            No orders placed yet
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.75rem', maxWidth: '360px', margin: '0 auto 1.75rem' }}>
            Treat your household to crisp vegetables and seasonal fruits harvested daily by passionate local farmers.
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Seasonal Produce <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {orders.map((order) => (
            <div
              key={order._id}
              style={{
                background: 'var(--bg-card)',
                borderRadius: '22px',
                padding: '1.75rem',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              {/* Order Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  borderBottom: '1px solid var(--border-subtle)',
                  paddingBottom: '1.25rem',
                  marginBottom: '1.25rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                      Order #{order._id.slice(-6).toUpperCase()}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      · {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                    <MapPin size={13} color="#16a34a" />
                    <span>Delivering to: {order.shippingAddress?.street}, {order.shippingAddress?.city}</span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ marginBottom: '6px' }}>{getStatusBadge(order.orderStatus)}</div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#16a34a' }}>
                    Total: ₹{order.totalAmount}
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'var(--bg-card-subtle)',
                      padding: '10px 14px',
                      borderRadius: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img
                        src={item.image || "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=80&q=80"}
                        alt={item.name}
                        style={{ width: '44px', height: '44px', borderRadius: '10px', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                          {item.name}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          From: {item.farmer?.farmName || item.farmer?.fullname || 'Local Farm'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, color: '#16a34a', fontSize: '0.9rem' }}>
                          ₹{item.price * item.quantity}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {item.quantity} {item.unit || 'kg'} × ₹{item.price}
                        </div>
                      </div>

                      {/* Rate Produce Button */}
                      <button
                        onClick={() =>
                          setReviewProduce({
                            _id: item.vegetable,
                            name: item.name,
                            image: item.image,
                            price: item.price,
                            unit: item.unit,
                            stock: 10,
                            category: 'Produce',
                            farmer: item.farmer
                          })
                        }
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '5px 10px',
                          borderRadius: '8px',
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          color: '#f59e0b'
                        }}
                        title="Rate & Review this harvest"
                      >
                        <Star size={13} fill="#f59e0b" /> Rate
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Footer Actions: Live Tracking & Invoice Buttons */}
              <div
                style={{
                  marginTop: '1.25rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Payment: <strong>{order.paymentMethod}</strong> ({order.paymentStatus}) · Free Eco-Pack
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {/* Live Order Tracking Trigger */}
                  <button
                    onClick={() => setSelectedTrackingOrderId(order._id)}
                    className="btn btn-secondary btn-sm"
                    style={{ gap: '6px' }}
                  >
                    <Navigation size={15} color="#16a34a" /> Live Track Delivery
                  </button>

                  {/* View Invoice Trigger */}
                  <button
                    onClick={() => setSelectedInvoiceOrderId(order._id)}
                    className="btn btn-secondary btn-sm"
                    style={{ gap: '6px' }}
                  >
                    <Receipt size={15} color="#0284c7" /> View Invoice
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invoice Modal */}
      {selectedInvoiceOrderId && (
        <InvoiceModal
          orderId={selectedInvoiceOrderId}
          onClose={() => setSelectedInvoiceOrderId(null)}
        />
      )}

      {/* Live Order Tracking Modal */}
      {selectedTrackingOrderId && (
        <LiveOrderTrackingModal
          orderId={selectedTrackingOrderId}
          onClose={() => setSelectedTrackingOrderId(null)}
          onStatusChange={fetchOrders}
        />
      )}

      {/* Review & Produce Quick View Modal */}
      {reviewProduce && (
        <ProduceDetailsModal
          produce={reviewProduce}
          onClose={() => setReviewProduce(null)}
        />
      )}
    </div>
  );
}
