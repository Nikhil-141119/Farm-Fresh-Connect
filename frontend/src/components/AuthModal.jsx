import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { X, Sprout, ShoppingBag, Lock, Mail, User, Phone, MapPin, Building2, AlertCircle } from 'lucide-react';

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalConfig, login, register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('user'); // 'user' | 'farmer'
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form fields
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    phone: '',
    farmName: '',
    city: '',
    state: ''
  });

  useEffect(() => {
    if (authModalConfig) {
      setRole(authModalConfig.role || 'user');
      setMode(authModalConfig.mode || 'login');
      setError('');
    }
  }, [authModalConfig, isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await login(formData.email, formData.password, role);
        const account = res?.user || res?.farmer || res?.account;
        if (account?.role === 'admin' || res?.role === 'admin') {
          navigate('/admin');
        } else if (role === 'farmer' || res?.role === 'farmer') {
          navigate('/farmer/dashboard');
        }
      } else {
        if (role === 'farmer') {
          await register({
            fullname: formData.fullname,
            email: formData.email,
            password: formData.password,
            farmName: formData.farmName,
            phone: formData.phone,
            location: { city: formData.city, state: formData.state }
          }, 'farmer');
        } else {
          await register({
            fullname: formData.fullname,
            email: formData.email,
            password: formData.password,
            phone: formData.phone,
          }, 'user');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        animation: 'fadeIn 0.2s ease forwards'
      }}
      onClick={closeAuthModal}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '24px',
          width: '100%',
          maxWidth: '460px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Ribbon */}
        <div
          style={{
            background: role === 'farmer' 
              ? 'linear-gradient(135deg, #15803d 0%, #166534 100%)' 
              : 'linear-gradient(135deg, #16a34a 0%, #059669 100%)',
            padding: '1.75rem 1.5rem',
            color: 'white',
            position: 'relative'
          }}
        >
          <button
            id="btn-close-auth-modal"
            onClick={closeAuthModal}
            style={{
              position: 'absolute',
              top: '18px',
              right: '18px',
              color: 'rgba(255, 255, 255, 0.8)',
              background: 'rgba(255, 255, 255, 0.15)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            {role === 'farmer' ? <Sprout size={24} /> : <ShoppingBag size={24} />}
            <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.9 }}>
              {role === 'farmer' ? 'Farmer Portal' : 'Customer Portal'}
            </span>
          </div>

          <h3 style={{ fontSize: '1.5rem', color: 'white', fontWeight: 700 }}>
            {mode === 'login' ? 'Welcome Back!' : 'Create Your Account'}
          </h3>
          <p style={{ fontSize: '0.875rem', opacity: 0.9, marginTop: '4px' }}>
            {role === 'farmer'
              ? 'List your harvest and connect with direct buyers'
              : 'Fresh organic produce delivered from local farms'}
          </p>
        </div>

        {/* Content Body */}
        <div style={{ padding: '1.5rem' }}>
          {/* Role Toggle */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              background: '#f1f5f9',
              borderRadius: '12px',
              padding: '4px',
              marginBottom: '1.25rem'
            }}
          >
            <button
              type="button"
              onClick={() => { setRole('user'); setError(''); }}
              style={{
                padding: '8px 12px',
                borderRadius: '9px',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                background: role === 'user' ? '#ffffff' : 'transparent',
                color: role === 'user' ? '#166534' : '#64748b',
                boxShadow: role === 'user' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none'
              }}
            >
              <ShoppingBag size={16} /> Shopper
            </button>
            <button
              type="button"
              onClick={() => { setRole('farmer'); setError(''); }}
              style={{
                padding: '8px 12px',
                borderRadius: '9px',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                background: role === 'farmer' ? '#ffffff' : 'transparent',
                color: role === 'farmer' ? '#166534' : '#64748b',
                boxShadow: role === 'farmer' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none'
              }}
            >
              <Sprout size={16} /> Farmer
            </button>
          </div>

          {error && (
            <div
              style={{
                background: '#fee2e2',
                color: '#991b1b',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '1rem',
                border: '1px solid #fecaca'
              }}
            >
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: '#94a3b8' }} />
                  <input
                    type="text"
                    name="fullname"
                    required
                    placeholder={role === 'farmer' ? 'e.g. Ramesh Patel' : 'e.g. Priya Sharma'}
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    value={formData.fullname}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            {mode === 'register' && role === 'farmer' && (
              <div className="form-group">
                <label className="form-label">Farm / Orchard Name</label>
                <div style={{ position: 'relative' }}>
                  <Building2 size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: '#94a3b8' }} />
                  <input
                    type="text"
                    name="farmName"
                    required
                    placeholder="e.g. Patel Organic Heritage Farm"
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    value={formData.farmName}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: '#94a3b8' }} />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="you@domain.com"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: '#94a3b8' }} />
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="••••••••"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: '#94a3b8' }} />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+91 98765 43210"
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            {mode === 'register' && role === 'farmer' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    name="city"
                    placeholder="e.g. Pune"
                    className="form-input"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input
                    type="text"
                    name="state"
                    placeholder="e.g. Maharashtra"
                    className="form-input"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.75rem', padding: '0.85rem' }}
            >
              {loading ? 'Please wait...' : mode === 'login' ? `Sign In as ${role === 'farmer' ? 'Farmer' : 'Customer'}` : `Join as ${role === 'farmer' ? 'Farmer' : 'Customer'}`}
            </button>
          </form>

          {/* Mode Switcher */}
          <div
            style={{
              marginTop: '1.25rem',
              textAlign: 'center',
              fontSize: '0.875rem',
              color: '#64748b'
            }}
          >
            {mode === 'login' ? (
              <span>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('register'); setError(''); }}
                  style={{ color: '#16a34a', fontWeight: 600 }}
                >
                  Create one now
                </button>
              </span>
            ) : (
              <span>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); }}
                  style={{ color: '#16a34a', fontWeight: 600 }}
                >
                  Sign in here
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
