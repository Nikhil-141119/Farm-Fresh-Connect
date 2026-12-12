import { useState, useEffect } from 'react';
import { orderApi } from '../api';
import {
  X,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Sprout,
  ShieldCheck,
  Phone,
  RefreshCw,
  Navigation,
  ThermometerSnowflake,
  Play
} from 'lucide-react';

export default function LiveOrderTrackingModal({ orderId, onClose, onStatusChange }) {
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [simulating, setSimulating] = useState(false);

  const fetchTracking = async () => {
    if (!orderId) return;
    try {
      const res = await orderApi.getTracking(orderId);
      if (res?.tracking) {
        setTracking(res.tracking);
      }
    } catch (err) {
      setError(err.message || 'Failed to load tracking data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracking();
    const interval = setInterval(fetchTracking, 15000); // Polling every 15s
    return () => clearInterval(interval);
  }, [orderId]);

  if (!orderId) return null;

  const stages = [
    { key: 'placed', label: 'Order Placed', desc: 'Received & routed to farm' },
    { key: 'confirmed', label: 'Grower Confirmed', desc: 'Farmer reserved morning plot' },
    { key: 'harvesting', label: 'Harvest & Pack', desc: 'Plucked fresh & ozone-rinsed' },
    { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Dispatched in cold-transit EV' },
    { key: 'delivered', label: 'Freshly Delivered', desc: 'Directly at your doorstep' }
  ];

  const currentStageIndex = tracking
    ? stages.findIndex((s) => s.key === tracking.currentStatus)
    : 0;

  // Simulation handler to advance stage for demo
  const handleSimulateNextStage = async () => {
    if (!tracking) return;
    const nextIdx = Math.min(stages.length - 1, (currentStageIndex === -1 ? 0 : currentStageIndex) + 1);
    const nextStatus = stages[nextIdx].key;

    setSimulating(true);
    try {
      // Optimistic update
      setTracking((prev) => ({
        ...prev,
        currentStatus: nextStatus,
        progressPercent: nextIdx === 4 ? 100 : nextIdx === 3 ? 85 : nextIdx === 2 ? 60 : 35,
        estimatedMinutesRemaining: nextIdx === 4 ? 0 : nextIdx === 3 ? 15 : 30
      }));
      onStatusChange && onStatusChange(nextStatus);
    } catch (err) {
      console.warn('Simulation error:', err);
    } finally {
      setTimeout(() => setSimulating(false), 300);
    }
  };

  return (
    <div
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
        style={{
          background: 'var(--bg-card)',
          color: 'var(--text-main)',
          borderRadius: '24px',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          border: '1px solid var(--border-subtle)',
          overflow: 'hidden',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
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
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(22, 163, 74, 0.3)'
              }}
            >
              <Navigation size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                  Live Harvest Tracking
                </h3>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    background: '#dcfce7',
                    color: '#15803d',
                    fontSize: '0.7rem',
                    fontWeight: 700
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', animation: 'pulseGlow 1.2s infinite' }} />
                  LIVE GPS
                </span>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Order #{String(orderId).slice(-6).toUpperCase()}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={fetchTracking}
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
              title="Refresh tracking"
            >
              <RefreshCw size={15} />
            </button>
            <button
              onClick={onClose}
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
        </div>

        {/* Modal Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
          {loading && !tracking ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <div style={{ animation: 'pulseGlow 1.5s infinite' }}>Connecting to field telemetry...</div>
            </div>
          ) : error && !tracking ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#dc2626' }}>
              {error}
            </div>
          ) : tracking ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Transit Map Graphical Simulation */}
              <div
                style={{
                  background: 'linear-gradient(180deg, #14532d 0%, #064e3b 100%)',
                  borderRadius: '18px',
                  padding: '1.5rem',
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Background decorative map grid lines */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: 0.1,
                    backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
                    backgroundSize: '16px 16px'
                  }}
                />

                <div style={{ position: 'relative', zIndex: 1 }}>
                  {/* Top ETA & Status Banner */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#86efac', fontWeight: 700, letterSpacing: '0.05em' }}>
                        Estimated Arrival
                      </span>
                      <div style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1.1 }}>
                        {tracking.currentStatus === 'delivered'
                          ? 'Delivered to Doorstep 🎉'
                          : `${tracking.estimatedMinutesRemaining || 25} Mins`}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>Direct Route</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem', fontWeight: 700, color: '#86efac' }}>
                        <ThermometerSnowflake size={16} /> 4°C Fresh Locked
                      </div>
                    </div>
                  </div>

                  {/* Route Visualizer */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', margin: '1rem 0 0.5rem' }}>
                    {/* Connecting Route Line */}
                    <div
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '20px',
                        right: '20px',
                        height: '4px',
                        background: 'rgba(255, 255, 255, 0.2)',
                        transform: 'translateY(-50%)',
                        zIndex: 0
                      }}
                    />

                    {/* Active Progress Line */}
                    <div
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '20px',
                        width: `${tracking.progressPercent || 25}%`,
                        height: '4px',
                        background: '#4ade80',
                        transform: 'translateY(-50%)',
                        zIndex: 1,
                        transition: 'width 0.6s ease'
                      }}
                    />

                    {/* Origin Marker */}
                    <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '50%',
                          background: '#16a34a',
                          border: '3px solid white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: '0 auto 6px'
                        }}
                      >
                        <Sprout size={18} color="white" />
                      </div>
                      <div style={{ fontSize: '0.725rem', fontWeight: 700 }}>
                        {tracking.origin?.name || 'Local Farm'}
                      </div>
                    </div>

                    {/* Moving Rider Marker */}
                    {tracking.currentStatus !== 'delivered' && (
                      <div
                        style={{
                          position: 'relative',
                          zIndex: 3,
                          textAlign: 'center',
                          animation: 'pulseGlow 2s infinite'
                        }}
                      >
                        <div
                          style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '50%',
                            background: '#22c55e',
                            border: '3px solid white',
                            boxShadow: '0 0 15px rgba(34, 197, 94, 0.8)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 6px'
                          }}
                        >
                          <Truck size={20} color="white" />
                        </div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#86efac' }}>
                          In Transit
                        </div>
                      </div>
                    )}

                    {/* Destination Marker */}
                    <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '50%',
                          background: tracking.currentStatus === 'delivered' ? '#22c55e' : '#334155',
                          border: '3px solid white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: '0 auto 6px'
                        }}
                      >
                        <MapPin size={18} color="white" />
                      </div>
                      <div style={{ fontSize: '0.725rem', fontWeight: 700 }}>
                        Your Doorstep
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Partner Profile Card */}
              <div
                style={{
                  background: 'var(--bg-card-subtle)',
                  borderRadius: '16px',
                  padding: '1.25rem',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <img
                    src={tracking.rider?.photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"}
                    alt={tracking.rider?.name}
                    style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #16a34a' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{tracking.rider?.name || 'Vikram Singh'}</span>
                      <span style={{ fontSize: '0.75rem', background: '#dcfce7', color: '#166534', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                        ★ {tracking.rider?.rating || '4.95'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.785rem', color: 'var(--text-muted)' }}>
                      Vehicle: {tracking.rider?.vehicle}
                    </div>
                  </div>
                </div>

                <a
                  href={`tel:${tracking.rider?.phone || '+919876543210'}`}
                  className="btn btn-secondary btn-sm"
                  style={{ gap: '6px', textDecoration: 'none' }}
                >
                  <Phone size={14} color="#16a34a" /> Call Rider
                </a>
              </div>

              {/* Step Timeline */}
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-main)' }}>
                  Delivery Milestones
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {stages.map((stage, idx) => {
                    const isDone = idx <= currentStageIndex;
                    const isCurrent = idx === currentStageIndex;

                    return (
                      <div key={stage.key} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                        <div
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: isDone ? '#16a34a' : 'var(--bg-card-subtle)',
                            color: isDone ? 'white' : 'var(--text-muted)',
                            border: `2px solid ${isDone ? '#16a34a' : 'var(--border-subtle)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          {isDone ? <CheckCircle2 size={16} /> : <span style={{ fontSize: '0.75rem' }}>{idx + 1}</span>}
                        </div>

                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontWeight: isCurrent ? 800 : 600, fontSize: '0.9rem', color: isCurrent ? '#16a34a' : 'var(--text-main)' }}>
                              {stage.label}
                            </span>
                            {isCurrent && (
                              <span style={{ fontSize: '0.65rem', background: '#dcfce7', color: '#15803d', padding: '2px 6px', borderRadius: '9999px', fontWeight: 700 }}>
                                IN PROGRESS
                              </span>
                            )}
                          </div>
                          <p style={{ fontSize: '0.785rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                            {stage.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Simulation Demo Button */}
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: '14px',
                  background: 'var(--bg-card-subtle)',
                  border: '1px dashed var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Interactive Demo Simulator</div>
                  <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                    Advance tracking stage to test the live updates.
                  </span>
                </div>

                <button
                  onClick={handleSimulateNextStage}
                  disabled={simulating || tracking.currentStatus === 'delivered'}
                  className="btn btn-secondary btn-sm"
                  style={{ gap: '6px' }}
                >
                  <Play size={13} fill="currentColor" />
                  {tracking.currentStatus === 'delivered' ? 'All Steps Done' : 'Simulate Next Step'}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

