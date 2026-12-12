import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import WishlistModal from './components/WishlistModal';
import CustomerSupportWidget from './components/CustomerSupportWidget';
import Toast from './components/Toast';

import HomePage from './pages/HomePage';
import FarmerDashboard from './pages/FarmerDashboard';
import ConsumerOrdersPage from './pages/ConsumerOrdersPage';
import FarmersDirectoryPage from './pages/FarmersDirectoryPage';
import FarmerProfilePage from './pages/FarmerProfilePage';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}>
      <Navbar />

      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/farmers" element={<FarmersDirectoryPage />} />
          <Route path="/farmers/:id" element={<FarmerProfilePage />} />
          <Route path="/my-orders" element={<ConsumerOrdersPage />} />
          <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      {/* Global Modals & Drawers */}
      <CartDrawer />
      <AuthModal />
      <WishlistModal />
      <CustomerSupportWidget />
      <Toast />
    </div>
  );
}
