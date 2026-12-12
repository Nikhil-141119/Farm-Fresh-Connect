import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi } from '../api';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, Receipt } from 'lucide-react';

export default function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, clearCart, subtotal, totalCount, showToast } = useCart();
  const { isAuthenticated, currentUser, currentRole, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Shipping form state
  const [shippingAddress, setShippingAddress] = useState({
    fullName: currentUser?.fullname || '',
    phone: currentUser?.phone || '',
    street: currentUser?.address?.street || '',
    city: currentUser?.address?.city || '',
    state: currentUser?.address?.state || '',
    pincode: currentUser?.address?.pincode || ''
  });

  // Sync address when user logs in or updates
  useEffect(() => {
    if (currentUser) {
      setShippingAddress((prev) => ({
        fullName: prev.fullName || currentUser.fullname || '',
        phone: prev.phone || currentUser.phone || '',
        street: prev.street || currentUser.address?.street || '',
        city: prev.city || currentUser.address?.city || '',
        state: prev.state || currentUser.address?.state || '',
        pincode: prev.pincode || currentUser.address?.pincode || ''
      }));
    }
  }, [currentUser]);

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [notes, setNotes] = useState('');

  if (!isCartOpen) return null;

  const handleAddressChange = (e) => {
    setShippingAddress({ ...shippingAddress, [e.target.name]: e.target.value });
  };

  const deliveryFee = subtotal >= 300 ? 0 : 35;
  const grandTotal = subtotal + deliveryFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (currentRole === 'farmer') {
      setError('Orders cannot be placed using a Farmer account. Please sign in as a Customer to place your order.');
      return;
    }

    if (!shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.street || !shippingAddress.city) {
      setError('Please provide your complete delivery address and phone number.');
      return;
    }

    setLoading(true);
    try {
      const orderPayload = {
        items: items.map((i) => ({
          vegetableId: i.vegetable._id || i.vegetable.id,
          quantity: i.quantity
        })),
        shippingAddress,
        paymentMethod,
        notes
      };

      const res = await orderApi.create(orderPayload);
      clearCart();
      setIsCartOpen(false);
      setIsCheckingOut(false);
      showToast('Order placed successfully! Official invoice & live GPS tracking generated.', 'success');
      navigate('/my-orders');
    } catch (err) {
      setError(err.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fallbackImage = "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80";

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'flex-end',
        animation: 'fadeIn 0.2s ease forwards'
      }}
      onClick={() => setIsCartOpen(false)}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          height: '100%',
          backgroundColor: 'var(--bg-card)',
          color: 'var(--text-main)',
          boxShadow: 'var(--shadow-xl)',
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          borderLeft: '1px solid var(--border-subtle)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-card)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#dcfce7',
                color: '#15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ShoppingBag size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                {isCheckingOut ? 'Delivery & Billing' : 'Your Harvest Basket'}
              </h2>
              <span style={{ fontSize: '0.785rem', color: 'var(--text-muted)' }}>
                {totalCount} {totalCount === 1 ? 'item' : 'items'} selected
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              if (isCheckingOut) {
                setIsCheckingOut(false);
              } else {
                setIsCartOpen(false);
              }
            }}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--bg-card-subtle)',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
          {error && (
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#ef4444',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '0.85rem',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {items.length === 0 ? (
            <div
              style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: '2rem 1rem'
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'var(--bg-card-subtle)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem'
                }}
              >
                <ShoppingBag size={30} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                Your harvest basket is empty
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', maxWidth: '280px', marginBottom: '1.5rem' }}>
                Explore vegetables and fruits freshly harvested this morning by local growers.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="btn btn-primary btn-sm"
              >
                Start Browsing Produce <ArrowRight size={15} />
              </button>
            </div>
          ) : !isCheckingOut ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {items.map((item) => {
                const vegId = item.vegetable._id || item.vegetable.id;
                const vegPrice = item.vegetable.price !== undefined ? Number(item.vegetable.price) : 40;

                return (
                  <div
                    key={vegId}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      padding: '12px',
                      borderRadius: '16px',
                      background: 'var(--bg-card-subtle)',
                      border: '1px solid var(--border-subtle)',
                      alignItems: 'center'
                    }}
                  >
                    <img
                      src={item.vegetable.image || fallbackImage}
                      alt={item.vegetable.name}
                      style={{
                        width: '68px',
                        height: '68px',
                        borderRadius: '12px',
                        objectFit: 'cover'
                      }}
                      onError={(e) => { e.target.src = fallbackImage; }}
                    />

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h4
                          style={{
                            fontSize: '0.95rem',
                            fontWeight: 700,
                            margin: '0 0 2px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {item.vegetable.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(vegId)}
                          style={{ color: 'var(--text-muted)', padding: '2px' }}
                          title="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        ₹{vegPrice} / {item.vegetable.unit || 'kg'}
                      </span>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '8px',
                            padding: '2px'
                          }}
                        >
                          <button
                            onClick={() => updateQuantity(vegId, item.quantity - 1)}
                            style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Minus size={13} />
                          </button>
                          <span style={{ width: '28px', textAlign: 'center', fontWeight: 700, fontSize: '0.825rem' }}>
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(vegId, item.quantity + 1)}
                            style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <div style={{ fontWeight: 800, color: '#16a34a', fontSize: '0.95rem' }}>
                          ₹{vegPrice * item.quantity}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#16a34a' }}>
                  1. Delivery Destination
                </span>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>Recipient Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  placeholder="e.g. John Doe"
                  className="form-input"
                  value={shippingAddress.fullName}
                  onChange={handleAddressChange}
                  style={{ fontSize: '0.85rem', padding: '0.6rem 0.8rem' }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="e.g. +91 98765 43210"
                  className="form-input"
                  value={shippingAddress.phone}
                  onChange={handleAddressChange}
                  style={{ fontSize: '0.85rem', padding: '0.6rem 0.8rem' }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>Street / House Address *</label>
                <input
                  type="text"
                  name="street"
                  required
                  placeholder="e.g. 104 Greenfield Residences"
                  className="form-input"
                  value={shippingAddress.street}
                  onChange={handleAddressChange}
                  style={{ fontSize: '0.85rem', padding: '0.6rem 0.8rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>City *</label>
                  <input
                    type="text"
                    name="city"
                    required
                    placeholder="City"
                    className="form-input"
                    value={shippingAddress.city}
                    onChange={handleAddressChange}
                    style={{ fontSize: '0.85rem', padding: '0.6rem 0.8rem' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>State *</label>
                  <input
                    type="text"
                    name="state"
                    required
                    placeholder="State"
                    className="form-input"
                    value={shippingAddress.state}
                    onChange={handleAddressChange}
                    style={{ fontSize: '0.85rem', padding: '0.6rem 0.8rem' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>Pincode *</label>
                <input
                  type="text"
                  name="pincode"
                  required
                  placeholder="e.g. 110001"
                  className="form-input"
                  value={shippingAddress.pincode}
                  onChange={handleAddressChange}
                  style={{ fontSize: '0.85rem', padding: '0.6rem 0.8rem' }}
                />
              </div>

              <div style={{ margin: '0.75rem 0 0.25rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#16a34a' }}>
                  2. Payment Method
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  style={{
                    padding: '10px',
                    borderRadius: '12px',
                    border: `2px solid ${paymentMethod === 'COD' ? '#16a34a' : 'var(--border-subtle)'}`,
                    background: paymentMethod === 'COD' ? 'rgba(34, 197, 94, 0.12)' : 'var(--bg-card-subtle)',
                    fontWeight: 600,
                    fontSize: '0.825rem',
                    color: paymentMethod === 'COD' ? '#16a34a' : 'var(--text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <CheckCircle2 size={15} color={paymentMethod === 'COD' ? '#16a34a' : 'var(--text-muted)'} />
                  Cash on Delivery
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  style={{
                    padding: '10px',
                    borderRadius: '12px',
                    border: `2px solid ${paymentMethod === 'UPI' ? '#16a34a' : 'var(--border-subtle)'}`,
                    background: paymentMethod === 'UPI' ? 'rgba(34, 197, 94, 0.12)' : 'var(--bg-card-subtle)',
                    fontWeight: 600,
                    fontSize: '0.825rem',
                    color: paymentMethod === 'UPI' ? '#16a34a' : 'var(--text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <CheckCircle2 size={15} color={paymentMethod === 'UPI' ? '#16a34a' : 'var(--text-muted)'} />
                  UPI / QR Scan
                </button>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>Delivery Note for Farmer (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Leave at door, or call on arrival"
                  className="form-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{ fontSize: '0.85rem', padding: '0.6rem 0.8rem' }}
                />
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div
            style={{
              padding: '1.25rem 1.5rem',
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-card-subtle)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <span>Produce Subtotal:</span>
              <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>₹{subtotal}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <span>Farm Dispatch Fee:</span>
              <span style={{ fontWeight: 600, color: deliveryFee === 0 ? '#16a34a' : 'var(--text-main)' }}>
                {deliveryFee === 0 ? 'FREE (Orders > ₹300)' : `₹${deliveryFee}`}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--border-subtle)', fontSize: '1.15rem' }}>
              <span style={{ fontWeight: 700 }}>Grand Total:</span>
              <span style={{ fontWeight: 800, color: '#16a34a' }}>₹{grandTotal}</span>
            </div>

            {!isAuthenticated ? (
              <button
                onClick={() => openAuthModal('login', 'user')}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.9rem' }}
              >
                Sign In to Checkout
              </button>
            ) : currentRole === 'farmer' ? (
              <button
                onClick={() => openAuthModal('login', 'user')}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.9rem', background: '#d97706', borderColor: '#d97706' }}
              >
                Sign In as Customer to Order
              </button>
            ) : !isCheckingOut ? (
              <button
                id="btn-proceed-checkout"
                onClick={() => setIsCheckingOut(true)}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.9rem', fontSize: '1rem' }}
              >
                Proceed to Delivery <ArrowRight size={18} />
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsCheckingOut(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={loading}
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                >
                  {loading ? 'Submitting Order...' : `Confirm Order (₹${grandTotal})`}
                </button>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <Receipt size={14} color="#16a34a" />
              <span>Official Tax Invoice & Live GPS Dispatch Included</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
