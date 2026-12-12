import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';
import {
  Sprout,
  ShoppingCart,
  Heart,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  Package,
  User
} from 'lucide-react';

export default function Navbar() {
  const { currentUser, isAuthenticated, isFarmer, isAdmin, logout, openAuthModal } = useAuth();
  const { totalCount, setIsCartOpen } = useCart();
  const { totalCount: wishlistCount, setIsWishlistOpen } = useWishlist();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="header-glass">
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '76px' }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: '0 4px 10px rgba(22, 163, 74, 0.3)'
            }}
          >
            <Sprout size={24} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', lineHeight: 1 }}>
              Farm<span style={{ color: '#16a34a' }}>Fresh</span>
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Direct Harvest Connect
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <Link
            to="/"
            style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', transition: 'color 0.2s' }}
            onMouseEnter={(e) => e.target.style.color = '#16a34a'}
            onMouseLeave={(e) => e.target.style.color = 'var(--text-main)'}
          >
            Marketplace
          </Link>

          <Link
            to="/farmers"
            style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', transition: 'color 0.2s' }}
            onMouseEnter={(e) => e.target.style.color = '#16a34a'}
            onMouseLeave={(e) => e.target.style.color = 'var(--text-main)'}
          >
            Meet the Farmers
          </Link>

          {isAuthenticated && !isFarmer && !isAdmin && (
            <Link
              to="/my-orders"
              style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Package size={17} color="#16a34a" />
              My Orders & Live Tracking
            </Link>
          )}

          {isFarmer && (
            <Link
              to="/farmer/dashboard"
              className="badge badge-farmer"
              style={{ textDecoration: 'none', padding: '6px 12px', fontSize: '0.85rem' }}
            >
              <LayoutDashboard size={16} />
              Farmer Studio
            </Link>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className="badge"
              style={{
                fontSize: '0.9rem',
                fontWeight: 700,
                color: '#fff',
                background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                padding: '7px 16px',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(22, 163, 74, 0.3)'
              }}
            >
              <LayoutDashboard size={16} />
              Admin Dashboard
            </Link>
          )}
        </nav>

        {/* Right side actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Dark Mode Toggle */}
          <button
            id="btn-toggle-theme"
            onClick={toggleTheme}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'var(--bg-card-subtle)',
              color: isDark ? '#facc15' : 'var(--text-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--border-subtle)',
              transition: 'all 0.2s'
            }}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {/* Wishlist Trigger */}
          {!isAdmin && (
            <button
              id="btn-open-wishlist"
              onClick={() => setIsWishlistOpen(true)}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'var(--bg-card-subtle)',
                color: 'var(--text-main)',
                border: '1px solid var(--border-subtle)',
                transition: 'all 0.2s'
              }}
              title="My Saved Wishlist"
            >
              <Heart size={19} fill={wishlistCount > 0 ? "#ef4444" : "none"} color={wishlistCount > 0 ? "#ef4444" : "currentColor"} />
              {wishlistCount > 0 && (
                <span
                  id="wishlist-badge-count"
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    background: '#ef4444',
                    color: 'white',
                    borderRadius: '9999px',
                    minWidth: '18px',
                    height: '18px',
                    padding: '0 4px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                  }}
                >
                  {wishlistCount}
                </span>
              )}
            </button>
          )}

          {/* Cart Trigger */}
          {!isAdmin && (
            <button
              id="btn-open-cart"
              onClick={() => setIsCartOpen(true)}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'var(--bg-card-subtle)',
                color: 'var(--text-main)',
                border: '1px solid var(--border-subtle)',
                transition: 'all 0.2s'
              }}
              title="Open Cart"
            >
              <ShoppingCart size={19} />
              {totalCount > 0 && (
                <span
                  id="cart-badge-count"
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    background: '#16a34a',
                    color: 'white',
                    borderRadius: '9999px',
                    minWidth: '18px',
                    height: '18px',
                    padding: '0 4px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                  }}
                >
                  {totalCount}
                </span>
              )}
            </button>
          )}

          {/* User / Auth State */}
          {!isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                id="btn-sign-in"
                onClick={() => openAuthModal('login', 'user')}
                className="btn btn-secondary btn-sm"
              >
                Sign In
              </button>
              <button
                id="btn-sell-produce"
                onClick={() => openAuthModal('register', 'farmer')}
                className="btn btn-primary btn-sm"
              >
                Sell Produce
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to={isAdmin ? "/admin" : (isFarmer ? "/farmer/dashboard" : "/my-orders")}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  textDecoration: 'none',
                  cursor: 'pointer'
                }}
                title={isAdmin ? "Open Admin Dashboard" : (isFarmer ? "Open Farmer Studio" : "View My Orders")}
              >
                <div
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: isAdmin ? '#fef3c7' : (isFarmer ? '#dcfce7' : '#e0f2fe'),
                    color: isAdmin ? '#b45309' : (isFarmer ? '#15803d' : '#0284c7'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <User size={15} />
                </div>
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {currentUser?.fullname?.split(' ')[0] || (isAdmin ? 'Admin' : 'User')}
                  </div>
                  <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', fontWeight: 700, color: isAdmin ? '#b45309' : (isFarmer ? '#16a34a' : '#0284c7') }}>
                    {isAdmin ? 'Admin' : (isFarmer ? 'Farmer' : 'Shopper')}
                  </span>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'var(--bg-card-subtle)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Log out"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
