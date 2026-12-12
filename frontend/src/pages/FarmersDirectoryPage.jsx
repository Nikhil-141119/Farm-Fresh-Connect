import { useState, useEffect } from 'react';
import { farmerApi } from '../api';
import { Link } from 'react-router-dom';
import { Sprout, MapPin, Search, ShieldCheck, ArrowRight, UserCheck } from 'lucide-react';

export default function FarmersDirectoryPage() {
  const [farmers, setFarmers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadFarmers = async () => {
    setLoading(true);
    try {
      const res = await farmerApi.getAll({ search: search || undefined });
      setFarmers(res.farmers || []);
    } catch (err) {
      console.error('Failed to load farmers:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadFarmers();
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="container" style={{ paddingTop: '3.5rem', paddingBottom: '5rem' }}>
      {/* Page Title */}
      <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3rem' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '9999px',
            background: '#f0fdf4',
            color: '#15803d',
            fontSize: '0.85rem',
            fontWeight: 700,
            marginBottom: '1rem',
            border: '1px solid #bbf7d0'
          }}
        >
          <UserCheck size={16} /> Verified Sustainable Growers
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: 800, color: '#0f172a', marginBottom: '1rem' }}>
          Meet the Local Farmers
        </h1>
        <p style={{ color: '#475569', fontSize: '1.05rem', lineHeight: 1.6 }}>
          Discover the families, regenerative growers, and orchards that harvest your food. Know your farmer, know your food.
        </p>

        {/* Search Bar */}
        <div style={{ position: 'relative', marginTop: '2rem', maxWidth: '480px', margin: '2rem auto 0' }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', top: '14px', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search by farm name, grower, city, or state..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '44px', borderRadius: '9999px', background: '#ffffff', boxShadow: '0 4px 14px rgba(0,0,0,0.04)' }}
          />
        </div>
      </div>

      {/* Farmers Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              style={{
                background: '#ffffff',
                borderRadius: '24px',
                height: '240px',
                border: '1px solid #e2e8f0',
                animation: 'pulseGlow 1.5s infinite ease-in-out'
              }}
            />
          ))}
        </div>
      ) : farmers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', background: '#ffffff', borderRadius: '24px', border: '1px dashed #cbd5e1', maxWidth: '480px', margin: '0 auto' }}>
          <Sprout size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', color: '#0f172a', marginBottom: '6px' }}>No farms found</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Try clearing your search query to see all registered farms.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {farmers.map((farmer) => (
            <div
              key={farmer._id}
              style={{
                background: '#ffffff',
                borderRadius: '24px',
                border: '1px solid #e2e8f0',
                padding: '1.75rem',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.25s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = '#86efac';
                e.currentTarget.style.boxShadow = '0 12px 24px -4px rgba(22, 101, 52, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.03)';
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '1.25rem' }}>
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '1.25rem',
                    boxShadow: '0 4px 10px rgba(22, 163, 74, 0.25)'
                  }}
                >
                  <Sprout size={28} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                    {farmer.farmName || `${farmer.fullname}'s Farm`}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    Grower: <strong>{farmer.fullname}</strong>
                  </div>
                </div>
              </div>

              {/* Location Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#166534', fontWeight: 600, marginBottom: '1rem' }}>
                <MapPin size={15} />
                <span>{farmer.location?.city ? `${farmer.location.city}, ${farmer.location.state || 'India'}` : 'Local Agro Zone'}</span>
              </div>

              {/* Bio */}
              <p
                style={{
                  fontSize: '0.875rem',
                  color: '#475569',
                  lineHeight: 1.5,
                  marginBottom: '1.5rem',
                  flex: 1,
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}
              >
                {farmer.bio || 'Dedicated to pesticide-free, eco-regenerative agriculture and bringing freshly picked nutrition straight to your dining table.'}
              </p>

              {/* Footer row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '1rem',
                  borderTop: '1px solid #f1f5f9'
                }}
              >
                <div style={{ fontSize: '0.825rem', color: '#16a34a', fontWeight: 700 }}>
                  🌱 {farmer.activeProduceCount || 0} Crops Listed
                </div>

                <Link
                  to={`/farmers/${farmer._id}`}
                  className="btn btn-secondary btn-sm"
                  style={{ gap: '6px' }}
                >
                  View Farm <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
