import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { reviewApi } from '../api';
import {
  X,
  MapPin,
  Calendar,
  Sprout,
  Plus,
  Minus,
  ShoppingCart,
  Sparkles,
  Heart,
  Star,
  CheckCircle2,
  MessageSquarePlus,
  Send
} from 'lucide-react';

export default function ProduceDetailsModal({ produce, onClose }) {
  const { addToCart, items } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated, currentUser, openAuthModal } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'reviews'

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(produce?.rating || 4.8);
  const [reviewCount, setReviewCount] = useState(produce?.reviewCount || 12);
  const [distribution, setDistribution] = useState({ 5: 8, 4: 3, 3: 1, 2: 0, 1: 0 });
  const [loadingReviews, setLoadingReviews] = useState(false);

  // New review form
  const [userRating, setUserRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const produceId = produce?._id || produce?.id;
  const inWishlist = isInWishlist(produceId);

  // Fetch reviews when modal opens
  useEffect(() => {
    async function loadReviews() {
      if (!produceId) return;
      setLoadingReviews(true);
      try {
        const res = await reviewApi.getReviews(produceId);
        if (res) {
          setReviews(res.reviews || []);
          if (res.avgRating) setAvgRating(res.avgRating);
          if (res.count !== undefined) setReviewCount(res.count);
          if (res.distribution) setDistribution(res.distribution);
        }
      } catch (err) {
        console.warn('Failed to load reviews:', err.message);
      } finally {
        setLoadingReviews(false);
      }
    }
    loadReviews();
  }, [produceId]);

  if (!produce) return null;

  const isOutOfStock = produce.stock <= 0 || produce.status === 'out_of_stock';
  const fallbackImage = "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80";

  const handleAdd = () => {
    addToCart(produce, quantity);
    onClose();
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal('login', 'user');
      return;
    }
    if (!comment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await reviewApi.createReview(produceId, {
        rating: userRating,
        comment: comment.trim()
      });
      if (res?.review) {
        setReviews((prev) => [res.review, ...prev]);
        setReviewCount((c) => c + 1);
        setComment('');
        setReviewSuccess(true);
        setTimeout(() => setReviewSuccess(false), 3000);
      }
    } catch (err) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const formattedDate = produce.harvestDate
    ? new Date(produce.harvestDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recent morning harvest';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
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
          maxWidth: '740px',
          maxHeight: '90vh',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          overflow: 'hidden',
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 1fr) 1.25fr',
          border: '1px solid var(--border-subtle)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Controls (Top Right) */}
        <div style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 10, display: 'flex', gap: '8px' }}>
          <button
            onClick={() => toggleWishlist(produce)}
            style={{
              background: inWishlist ? '#ef4444' : 'var(--bg-card)',
              color: inWishlist ? 'white' : 'var(--text-main)',
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              border: '1px solid var(--border-subtle)'
            }}
            title={inWishlist ? "Saved to wishlist" : "Add to wishlist"}
          >
            <Heart size={16} fill={inWishlist ? "white" : "none"} />
          </button>

          <button
            onClick={onClose}
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text-main)',
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Left Side: Produce Showcase */}
        <div style={{ position: 'relative', minHeight: '340px', background: 'var(--bg-card-subtle)' }}>
          <img
            src={produce.image || fallbackImage}
            alt={produce.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => { e.target.src = fallbackImage; }}
          />

          <div style={{ position: 'absolute', bottom: '16px', left: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {produce.isOrganic && (
              <span className="badge badge-organic" style={{ backdropFilter: 'blur(6px)' }}>
                <Sparkles size={12} color="#16a34a" /> 100% Certified Organic
              </span>
            )}
            <span
              style={{
                background: 'rgba(15, 23, 42, 0.8)',
                color: 'white',
                padding: '4px 10px',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 600
              }}
            >
              {produce.category}
            </span>
          </div>
        </div>

        {/* Right Side: Details & Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '85vh', overflowY: 'auto', padding: '1.75rem' }}>
          {/* Farmer Info Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: '#dcfce7',
                color: '#15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700
              }}
            >
              <Sprout size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.925rem', fontWeight: 800 }}>
                {produce.farmer?.farmName || produce.farmer?.fullname || 'Heritage Organic Farm'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.785rem', color: 'var(--text-muted)' }}>
                <MapPin size={12} color="#16a34a" />
                {produce.farmer?.location?.city || 'Local Farm Belt'}, {produce.farmer?.location?.state || 'India'}
              </div>
            </div>
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            {produce.name}
          </h2>

          {/* Rating Summary Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#f59e0b', fontWeight: 800, fontSize: '0.9rem' }}>
              <Star size={16} fill="#f59e0b" color="#f59e0b" />
              <span>{avgRating}</span>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              ({reviewCount} customer {reviewCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>

          {/* Price */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '1rem' }}>
            <span style={{ fontSize: '1.75rem', fontWeight: 800, color: '#16a34a' }}>
              ₹{produce.price}
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              per {produce.unit || 'kg'}
            </span>
          </div>

          {/* Tabs Selector: Details vs Reviews */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', marginBottom: '1rem', gap: '1rem' }}>
            <button
              onClick={() => setActiveTab('details')}
              style={{
                paddingBottom: '8px',
                fontWeight: 700,
                fontSize: '0.875rem',
                color: activeTab === 'details' ? '#16a34a' : 'var(--text-muted)',
                borderBottom: `2px solid ${activeTab === 'details' ? '#16a34a' : 'transparent'}`
              }}
            >
              Description & Field Info
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              style={{
                paddingBottom: '8px',
                fontWeight: 700,
                fontSize: '0.875rem',
                color: activeTab === 'reviews' ? '#16a34a' : 'var(--text-muted)',
                borderBottom: `2px solid ${activeTab === 'reviews' ? '#16a34a' : 'transparent'}`
              }}
            >
              Reviews & Ratings ({reviewCount})
            </button>
          </div>

          {/* TAB 1: DETAILS */}
          {activeTab === 'details' && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                {produce.description || 'Grown with regenerative organic practices using nutrient-dense natural soil and clean irrigation. Plucked fresh to preserve taste and vitality.'}
              </p>

              {/* Metadata badges */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-card-subtle)', padding: '6px 10px', borderRadius: '8px' }}>
                  <Calendar size={14} color="#16a34a" />
                  <span>Harvested: {formattedDate}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-card-subtle)', padding: '6px 10px', borderRadius: '8px' }}>
                  <span>Stock: {produce.stock} {produce.unit} left</span>
                </div>
              </div>

              {/* Quantity and Add to Cart */}
              <div style={{ marginTop: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Quantity:</span>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      background: 'var(--bg-card-subtle)',
                      borderRadius: '10px',
                      padding: '3px'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ width: '36px', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(produce.stock, q + 1))}
                      style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Total: <strong style={{ color: '#16a34a' }}>₹{produce.price * quantity}</strong>
                  </span>
                </div>

                <button
                  onClick={handleAdd}
                  disabled={isOutOfStock}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '0.85rem' }}
                >
                  <ShoppingCart size={18} />
                  {isOutOfStock ? 'Currently Out of Stock' : `Add ${quantity} ${produce.unit} to Cart`}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: REVIEWS & RATINGS */}
          {activeTab === 'reviews' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
              {/* Rating score & bars */}
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'var(--bg-card-subtle)', padding: '12px 16px', borderRadius: '16px' }}>
                <div style={{ textAlign: 'center', minWidth: '70px' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f59e0b', lineHeight: 1 }}>{avgRating}</div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '2px', color: '#f59e0b', margin: '4px 0' }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={12} fill={s <= Math.round(avgRating) ? "#f59e0b" : "none"} color="#f59e0b" />
                    ))}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>out of 5.0</div>
                </div>

                {/* Progress bars */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = distribution[star] || 0;
                    const percent = reviewCount > 0 ? (count / reviewCount) * 100 : 0;
                    return (
                      <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.725rem' }}>
                        <span style={{ width: '22px', textAlign: 'right', color: 'var(--text-muted)' }}>{star}★</span>
                        <div style={{ flex: 1, height: '6px', background: 'var(--border-subtle)', borderRadius: '9999px', overflow: 'hidden' }}>
                          <div style={{ width: `${percent}%`, height: '100%', background: '#f59e0b', borderRadius: '9999px' }} />
                        </div>
                        <span style={{ width: '18px', color: 'var(--text-muted)', fontSize: '0.7rem' }}>{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Write Review Form */}
              <div style={{ background: 'var(--bg-card-subtle)', padding: '14px', borderRadius: '16px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Rate this harvest</span>

                  {/* Interactive Star Picker */}
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setUserRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        style={{ color: '#f59e0b' }}
                      >
                        <Star
                          size={18}
                          fill={(hoverRating || userRating) >= star ? "#f59e0b" : "none"}
                          color="#f59e0b"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {reviewSuccess ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#16a34a', fontSize: '0.85rem', fontWeight: 600 }}>
                    <CheckCircle2 size={16} /> Thank you! Your review has been recorded.
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit}>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your feedback on freshness, taste, and delivery..."
                      rows={2}
                      className="form-textarea"
                      style={{ fontSize: '0.85rem', minHeight: '60px', marginBottom: '8px' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="submit"
                        disabled={submittingReview || !comment.trim()}
                        className="btn btn-primary btn-sm"
                      >
                        <Send size={13} /> {submittingReview ? 'Submitting...' : 'Post Review'}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Customer Reviews List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {reviews.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Be the first verified shopper to review this morning harvest!
                  </div>
                ) : (
                  reviews.map((r, i) => (
                    <div
                      key={r._id || i}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '12px',
                        background: 'var(--bg-card-subtle)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '0.825rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 700 }}>{r.userName || r.user?.fullname || 'Verified Customer'}</span>
                          <span style={{ fontSize: '0.65rem', background: '#dcfce7', color: '#15803d', padding: '1px 5px', borderRadius: '4px', fontWeight: 700 }}>
                            Verified Purchase
                          </span>
                        </div>
                        <div style={{ display: 'flex', color: '#f59e0b' }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} size={11} fill={s <= r.rating ? "#f59e0b" : "none"} color="#f59e0b" />
                          ))}
                        </div>
                      </div>
                      <p style={{ margin: 0, color: 'var(--text-main)', lineHeight: 1.4 }}>
                        {r.comment}
                      </p>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
