import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { X, Heart, ShoppingBag, Trash2, ArrowRight, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function WishlistModal() {
  const { items, isWishlistOpen, setIsWishlistOpen, removeFromWishlist, moveItemToCart, moveAllToCart, clearWishlist } = useWishlist();

  if (!isWishlistOpen) return null;

  const fallbackImage = "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80";

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        justifyContent: 'flex-end',
        animation: 'fadeIn 0.2s ease forwards'
      }}
      onClick={() => setIsWishlistOpen(false)}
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
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Heart size={20} fill="#ef4444" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>My Wishlist</h2>
              <span style={{ fontSize: '0.785rem', color: 'var(--text-muted)' }}>
                {items.length} {items.length === 1 ? 'crop saved' : 'crops saved'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {items.length > 0 && (
              <button
                onClick={clearWishlist}
                style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '4px 8px' }}
                title="Clear all items"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => setIsWishlistOpen(false)}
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

        {/* Wishlist Items List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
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
                  background: 'rgba(239, 68, 68, 0.1)',
                  color: '#ef4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem'
                }}
              >
                <Heart size={30} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                Your Wishlist is Empty
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', maxWidth: '280px', marginBottom: '1.5rem' }}>
                Save seasonal vegetables and fruits by tapping the heart icon on any produce card.
              </p>
              <button
                onClick={() => setIsWishlistOpen(false)}
                className="btn btn-primary btn-sm"
              >
                Explore Marketplace <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {items.map((produce) => {
                const produceId = produce._id || produce.id;
                const isOutOfStock = produce.stock <= 0 || produce.status === 'out_of_stock';

                return (
                  <div
                    key={produceId}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      padding: '12px',
                      borderRadius: '16px',
                      background: 'var(--bg-card-subtle)',
                      border: '1px solid var(--border-subtle)',
                      position: 'relative',
                      alignItems: 'center'
                    }}
                  >
                    <img
                      src={produce.image || fallbackImage}
                      alt={produce.name}
                      style={{
                        width: '70px',
                        height: '70px',
                        borderRadius: '12px',
                        objectFit: 'cover'
                      }}
                      onError={(e) => { e.target.src = fallbackImage; }}
                    />

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                        <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 700, textTransform: 'uppercase' }}>
                          {produce.category || 'Produce'}
                        </span>
                        {produce.isOrganic && (
                          <span style={{ fontSize: '0.65rem', background: '#dcfce7', color: '#166534', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                            Organic
                          </span>
                        )}
                      </div>

                      <h4
                        style={{
                          fontSize: '0.95rem',
                          fontWeight: 700,
                          margin: '0 0 4px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {produce.name}
                      </h4>

                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '6px' }}>
                        <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#16a34a' }}>
                          ₹{produce.price}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          /{produce.unit || 'kg'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          onClick={() => moveItemToCart(produce)}
                          disabled={isOutOfStock}
                          className="btn btn-primary btn-sm"
                          style={{
                            padding: '4px 10px',
                            fontSize: '0.75rem',
                            borderRadius: '8px'
                          }}
                        >
                          <ShoppingBag size={13} /> {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                        </button>

                        <button
                          onClick={() => removeFromWishlist(produceId)}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            background: 'transparent',
                            color: 'var(--text-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                          title="Remove from wishlist"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div
            style={{
              padding: '1.25rem',
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-card)'
            }}
          >
            <button
              onClick={moveAllToCart}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem' }}
            >
              <ShoppingBag size={18} /> Move All Available to Cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

