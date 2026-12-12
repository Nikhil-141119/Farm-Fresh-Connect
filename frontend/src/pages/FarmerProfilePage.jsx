import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { farmerApi } from '../api';
import ProduceCard from '../components/ProduceCard';
import ProduceDetailsModal from '../components/ProduceDetailsModal';
import { Sprout, MapPin, Phone, ShieldCheck, ArrowLeft, Mail } from 'lucide-react';

export default function FarmerProfilePage() {
  const { id } = useParams();
  const [farmer, setFarmer] = useState(null);
  const [produce, setProduce] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduce, setQuickViewProduce] = useState(null);

  useEffect(() => {
    async function fetchFarmer() {
      setLoading(true);
      try {
        const res = await farmerApi.getById(id);
        setFarmer(res.farmer);
        setProduce(res.produce || []);
      } catch (err) {
        console.error('Failed to load farmer profile:', err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchFarmer();
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <div style={{ animation: 'pulseGlow 1.5s infinite', fontSize: '1.25rem', color: '#16a34a', fontWeight: 600 }}>
          Loading farm profile...
        </div>
      </div>
    );
  }

  if (!farmer) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', color: '#0f172a', marginBottom: '1rem' }}>Farm Not Found</h2>
        <Link to="/farmers" className="btn btn-secondary">
          <ArrowLeft size={16} /> Return to Farmers Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '5rem' }}>
      {/* Back button */}
      <Link
        to="/farmers"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: '#64748b',
          fontSize: '0.875rem',
          fontWeight: 600,
          marginBottom: '1.5rem'
        }}
      >
        <ArrowLeft size={16} /> Back to All Farmers
      </Link>

      {/* Farm Profile Header Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #052e16 0%, #14532d 100%)',
          borderRadius: '24px',
          padding: '2.5rem',
          color: 'white',
          boxShadow: '0 12px 30px rgba(5, 46, 22, 0.2)',
          marginBottom: '3rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '20px',
              background: '#22c55e',
              color: '#052e16',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 18px rgba(34, 197, 94, 0.3)'
            }}
          >
            <Sprout size={44} />
          </div>

          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span
                style={{
                  background: 'rgba(34, 197, 94, 0.25)',
                  border: '1px solid rgba(74, 222, 128, 0.4)',
                  color: '#4ade80',
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}
              >
                Direct Certified Farm
              </span>
            </div>

            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'white', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
              {farmer.farmName || `${farmer.fullname}'s Heritage Farm`}
            </h1>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.9rem', color: '#bbf7d0', marginBottom: '1.25rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={16} />
                {farmer.location?.city ? `${farmer.location.street ? `${farmer.location.street}, ` : ''}${farmer.location.city}, ${farmer.location.state || 'India'}` : 'Organic Agricultural Belt'}
              </span>

              {farmer.phone && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={16} />
                  {farmer.phone}
                </span>
              )}
            </div>

            <p style={{ color: '#e2e8f0', fontSize: '0.95rem', lineHeight: 1.6, maxWidth: '720px' }}>
              {farmer.bio || 'We practice chemical-free regenerative farming. Our produce is cultivated with compost, natural rainwater, and traditional farming wisdom to deliver pure nourishment.'}
            </p>
          </div>
        </div>
      </div>

      {/* Available Crops Section */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
              Harvest From This Farm
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              {produce.length} seasonal crops currently available for direct purchase
            </p>
          </div>
        </div>

        {produce.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', background: '#ffffff', borderRadius: '24px', border: '1px dashed #cbd5e1' }}>
            <Sprout size={40} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.2rem', color: '#0f172a', marginBottom: '6px' }}>
              No crops currently ready for harvest
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              Check back soon as new seasonal plantings mature.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1.75rem' }}>
            {produce.map((item) => (
              <ProduceCard
                key={item._id}
                produce={item}
                onQuickView={(p) => setQuickViewProduce(p)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      {quickViewProduce && (
        <ProduceDetailsModal
          produce={quickViewProduce}
          onClose={() => setQuickViewProduce(null)}
        />
      )}
    </div>
  );
}
