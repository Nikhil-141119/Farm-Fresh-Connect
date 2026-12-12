import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { Plus, Check, MapPin, Sparkles, AlertCircle, Heart, Star } from 'lucide-react';

export default function ProduceCard({ produce, onQuickView }) {
  const { addToCart, items } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  if (!produce) return null;

  const produceId = produce._id || produce.id;
  const isOutOfStock = produce.stock <= 0 || produce.status === 'out_of_stock';
  const cartItem = items.find((i) => (i.vegetable._id || i.vegetable.id) === produceId);
  const cartQuantity = cartItem ? cartItem.quantity : 0;
  const inWishlist = isInWishlist(produceId);

  const fallbackImage = "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80";

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        borderRadius: '20px',
        border: '1px solid var(--border-subtle)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-sm)',
        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-xl)';
        e.currentTarget.style.borderColor = 'var(--primary-400)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
        e.currentTarget.style.borderColor = 'var(--border-subtle)';
      }}
    >
      {/* Image Container */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          paddingTop: '68%',
          background: 'var(--bg-card-subtle)',
          overflow: 'hidden',
          cursor: 'pointer'
        }}
        onClick={() => onQuickView && onQuickView(produce)}
      >
        <img
          src={produce.image || fallbackImage}
          alt={produce.name}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease'
          }}
          onError={(e) => {
            e.target.src = fallbackImage;
          }}
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        />

        {/* Badges Overlay */}
        <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {produce.isOrganic && (
            <span
              className="badge badge-organic"
              style={{ backdropFilter: 'blur(4px)' }}
            >
              <Sparkles size={12} color="#16a34a" /> 100% Organic
            </span>
          )}
          {isOutOfStock && (
            <span
              className="badge badge-status-out_of_stock"
              style={{ backdropFilter: 'blur(4px)' }}
            >
              <AlertCircle size={12} /> Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist Heart Button (Top Right) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(produce);
          }}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: inWishlist ? 'rgba(239, 68, 68, 0.95)' : 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            transition: 'all 0.2s',
            zIndex: 2
          }}
          title={inWishlist ? "Remove from wishlist" : "Save to wishlist"}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.12)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <Heart size={18} fill={inWishlist ? "white" : "none"} strokeWidth={2.2} />
        </button>

        {/* Category Pill (Bottom Right of Image) */}
        <div style={{ position: 'absolute', bottom: '10px', right: '12px' }}>
          <span
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              color: 'white',
              backdropFilter: 'blur(4px)',
              padding: '3px 9px',
              borderRadius: '9999px',
              fontSize: '0.7rem',
              fontWeight: 600
            }}
          >
            {produce.category || 'Produce'}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Farm Location / Name */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.785rem', color: '#16a34a', fontWeight: 600 }}>
            <MapPin size={13} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '160px' }}>
              {produce.farmer?.farmName || produce.farmer?.fullname || 'Local Farm'}
            </span>
          </div>

          {/* Star Rating snippet */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.785rem', color: '#f59e0b', fontWeight: 700 }}>
            <Star size={13} fill="#f59e0b" color="#f59e0b" />
            <span>{produce.rating || 4.8}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.725rem', fontWeight: 500 }}>
              ({produce.reviewCount || 12})
            </span>
          </div>
        </div>

        {/* Title */}
        <h3
          onClick={() => onQuickView && onQuickView(produce)}
          style={{
            fontSize: '1.15rem',
            fontWeight: 700,
            color: 'var(--text-main)',
            marginBottom: '6px',
            cursor: 'pointer',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
          title={produce.name}
        >
          {produce.name}
        </h3>

        {/* Short description */}
        <p
          style={{
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            lineHeight: 1.4,
            height: '2.8em',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            marginBottom: '1rem'
          }}
        >
          {produce.description || 'Farm-fresh harvest plucked at peak maturity for maximum nutrition and crisp flavor.'}
        </p>

        {/* Bottom row: Price and Cart Action */}
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a' }}>
                ₹{produce.price !== undefined ? produce.price : 40}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                /{produce.unit || 'kg'}
              </span>
            </div>
            <span style={{ fontSize: '0.725rem', color: isOutOfStock ? '#dc2626' : '#16a34a', fontWeight: 600 }}>
              {isOutOfStock ? 'Sold out' : `${produce.stock} ${produce.unit || 'kg'} available`}
            </span>
          </div>

          <button
            id={`btn-add-produce-${produceId}`}
            onClick={() => addToCart(produce, 1)}
            disabled={isOutOfStock}
            style={{
              background: isOutOfStock ? 'var(--border-subtle)' : cartQuantity > 0 ? '#15803d' : '#16a34a',
              color: isOutOfStock ? 'var(--text-muted)' : 'white',
              cursor: isOutOfStock ? 'not-allowed' : 'pointer',
              padding: '8px 14px',
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: isOutOfStock ? 'none' : '0 3px 8px rgba(22, 163, 74, 0.25)',
              transition: 'all 0.2s'
            }}
          >
            {cartQuantity > 0 ? (
              <>
                <Check size={16} /> In Cart ({cartQuantity})
              </>
            ) : (
              <>
                <Plus size={16} /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
