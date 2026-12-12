import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistApi } from '../api';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast, addToCart } = useCart();
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('ffc_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('ffc_wishlist', JSON.stringify(items));
  }, [items]);

  // Sync with backend when user is authenticated
  const fetchBackendWishlist = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setLoading(true);
      const res = await wishlistApi.getWishlist();
      if (res && res.items) {
        setItems(res.items);
      }
    } catch (err) {
      console.warn('Could not sync wishlist from server:', err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchBackendWishlist();
    }
  }, [isAuthenticated, fetchBackendWishlist]);

  const isInWishlist = (produceId) => {
    if (!produceId) return false;
    return items.some((item) => (item._id || item.id) === produceId);
  };

  const toggleWishlist = async (produce) => {
    if (!produce) return;
    const produceId = produce._id || produce.id;
    const exists = isInWishlist(produceId);

    if (exists) {
      setItems((prev) => prev.filter((item) => (item._id || item.id) !== produceId));
      showToast?.(`Removed "${produce.name}" from your Wishlist`, 'info');
    } else {
      setItems((prev) => [...prev, produce]);
      showToast?.(`Added "${produce.name}" to your Wishlist ❤️`, 'success');
    }

    if (isAuthenticated) {
      try {
        await wishlistApi.toggle(produceId);
      } catch (err) {
        console.warn('Wishlist backend toggle failed:', err.message);
      }
    }
  };

  const removeFromWishlist = async (produceId) => {
    const item = items.find((i) => (i._id || i.id) === produceId);
    setItems((prev) => prev.filter((i) => (i._id || i.id) !== produceId));
    if (item) {
      showToast?.(`Removed "${item.name}" from Wishlist`, 'info');
    }
    if (isAuthenticated) {
      try {
        await wishlistApi.remove(produceId);
      } catch (err) {
        console.warn('Failed to remove from server wishlist:', err.message);
      }
    }
  };

  const clearWishlist = () => {
    setItems([]);
  };

  const moveItemToCart = (produce) => {
    if (!produce) return;
    const produceId = produce._id || produce.id;
    addToCart(produce, 1);
    removeFromWishlist(produceId);
  };

  const moveAllToCart = () => {
    items.forEach((produce) => {
      if (produce.stock > 0 && produce.status !== 'out_of_stock') {
        addToCart(produce, 1);
      }
    });
    setItems([]);
    showToast?.('All available wishlist items moved to your cart!', 'success');
    setIsWishlistOpen(false);
  };

  const totalCount = items.length;

  return (
    <WishlistContext.Provider
      value={{
        items,
        totalCount,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        moveItemToCart,
        moveAllToCart,
        isWishlistOpen,
        setIsWishlistOpen,
        loading
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}

