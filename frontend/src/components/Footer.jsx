import { Sprout, Heart, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAdmin } = useAuth();
  return (
    <footer style={{ background: '#052e16', color: '#e2e8f0', marginTop: '5rem', paddingTop: '4rem', paddingBottom: '2.5rem' }}>
      <div className="container">
        {/* Value Props Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.5rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            marginBottom: '3.5rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <div style={{ background: 'rgba(34, 197, 94, 0.2)', padding: '10px', borderRadius: '12px', color: '#4ade80' }}>
              <Sprout size={24} />
            </div>
            <div>
              <h4 style={{ color: 'white', fontSize: '1rem', marginBottom: '4px' }}>100% Direct Harvest</h4>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Direct from verified family farms. Zero middlemen markups.</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <div style={{ background: 'rgba(34, 197, 94, 0.2)', padding: '10px', borderRadius: '12px', color: '#4ade80' }}>
              <Truck size={24} />
            </div>
            <div>
              <h4 style={{ color: 'white', fontSize: '1rem', marginBottom: '4px' }}>Same-Day Dispatch</h4>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Produce plucked at sunrise and delivered fresh by dusk.</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <div style={{ background: 'rgba(34, 197, 94, 0.2)', padding: '10px', borderRadius: '12px', color: '#4ade80' }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 style={{ color: 'white', fontSize: '1rem', marginBottom: '4px' }}>Verified Organic</h4>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Cultivated naturally without harmful synthetic pesticides.</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <div style={{ background: 'rgba(34, 197, 94, 0.2)', padding: '10px', borderRadius: '12px', color: '#4ade80' }}>
              <RefreshCw size={24} />
            </div>
            <div>
              <h4 style={{ color: 'white', fontSize: '1rem', marginBottom: '4px' }}>Farmer First Economy</h4>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Farmers keep 90%+ of sale proceeds directly in their hands.</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr 1.5fr',
            gap: '2.5rem',
            marginBottom: '3rem'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#22c55e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#052e16'
                }}
              >
                <Sprout size={20} />
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>
                FarmFresh Connect
              </span>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', maxWidth: '340px', lineHeight: 1.6 }}>
              A regenerative food network connecting conscious consumers directly with passionate farmers for a healthier, more sustainable community.
            </p>
          </div>

          <div>
            <h4 style={{ color: 'white', fontSize: '0.95rem', marginBottom: '1rem' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.875rem', color: '#94a3b8' }}>
              <li><Link to="/" style={{ color: 'inherit' }}>Seasonal Produce</Link></li>
              <li><Link to="/farmers" style={{ color: 'inherit' }}>Local Farms Directory</Link></li>
              <li><Link to="/my-orders" style={{ color: 'inherit' }}>Order Tracking</Link></li>
              {isAdmin && <li><Link to="/admin" style={{ color: '#4ade80', fontWeight: 700 }}>🛡️ Admin Dashboard</Link></li>}
            </ul>
          </div>

          <div>
            <h4 style={{ color: 'white', fontSize: '0.95rem', marginBottom: '1rem' }}>Categories</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.875rem', color: '#94a3b8' }}>
              <li>Leafy Greens</li>
              <li>Root Vegetables</li>
              <li>Seasonal Fruits</li>
              <li>Farm Fresh Herbs</li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: 'white', fontSize: '0.95rem', marginBottom: '1rem' }}>Are You a Grower?</h4>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '1rem', lineHeight: 1.5 }}>
              List your harvest today, set your own fair prices, and sell directly to consumers.
            </p>
            <Link to="/farmer/dashboard" className="btn btn-primary btn-sm">
              Open Farmer Studio
            </Link>
          </div>
        </div>

        {/* Bottom copyright */}
        <div
          style={{
            paddingTop: '2rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.825rem',
            color: '#64748b'
          }}
        >
          <span>© {new Date().getFullYear()} FarmFresh Connect. Empowering Agriculture.</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            Built with <Heart size={14} color="#ef4444" fill="#ef4444" /> for farmers and healthy families
          </span>
        </div>
      </div>
    </footer>
  );
}
