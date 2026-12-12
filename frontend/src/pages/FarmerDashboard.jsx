import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { vegetableApi, orderApi } from '../api';
import { 
  Sprout, Plus, Package, ShoppingCart, TrendingUp, AlertCircle, 
  Trash2, Edit3, X, UploadCloud, CheckCircle2, Clock, Truck, MapPin, Phone
} from 'lucide-react';

export default function FarmerDashboard() {
  const { currentUser, isFarmer, isAdmin, openAuthModal } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, navigate]);

  const [activeTab, setActiveTab] = useState('produce'); // 'produce' | 'orders'
  const [produceList, setProduceList] = useState([]);
  const [stats, setStats] = useState({ totalListings: 0, inStock: 0, outOfStock: 0 });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduce, setEditingProduce] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Vegetables',
    description: '',
    price: '',
    unit: 'kg',
    stock: '25',
    isOrganic: true,
    imageUrl: '',
    imageFile: null
  });

  const loadDashboardData = async () => {
    if (!isFarmer) return;
    setLoading(true);
    try {
      const [produceRes, ordersRes] = await Promise.all([
        vegetableApi.getMyProduce(),
        orderApi.getFarmerOrders()
      ]);

      setProduceList(produceRes.vegetables || []);
      setStats(produceRes.stats || { totalListings: 0, inStock: 0, outOfStock: 0 });
      setOrders(ordersRes.orders || []);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFarmer) {
      loadDashboardData();
    }
  }, [isFarmer]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingProduce(null);
    setFormData({
      name: '',
      category: 'Vegetables',
      description: '',
      price: '',
      unit: 'kg',
      stock: '25',
      isOrganic: true,
      imageUrl: '',
      imageFile: null
    });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (produce) => {
    setEditingProduce(produce);
    setFormData({
      name: produce.name,
      category: produce.category,
      description: produce.description || '',
      price: produce.price,
      unit: produce.unit || 'kg',
      stock: produce.stock,
      isOrganic: produce.isOrganic,
      imageUrl: produce.image || '',
      imageFile: null
    });
    setIsModalOpen(true);
  };

  // Submit Produce
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('category', formData.category);
      payload.append('description', formData.description);
      payload.append('price', formData.price);
      payload.append('unit', formData.unit);
      payload.append('stock', formData.stock);
      payload.append('isOrganic', formData.isOrganic);

      if (formData.imageFile) {
        payload.append('image', formData.imageFile);
      } else if (formData.imageUrl) {
        payload.append('imageUrl', formData.imageUrl);
      }

      if (editingProduce) {
        await vegetableApi.update(editingProduce._id, payload);
        showToast('Produce listing updated successfully!', 'success');
      } else {
        await vegetableApi.create(payload);
        showToast('New harvest listed successfully!', 'success');
      }

      setIsModalOpen(false);
      loadDashboardData();
    } catch (err) {
      showToast(err.message || 'Failed to save produce', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  // Delete Produce
  const handleDeleteProduce = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove ${name} from your listings?`)) {
      return;
    }

    try {
      await vegetableApi.delete(id);
      showToast('Produce removed from inventory', 'info');
      loadDashboardData();
    } catch (err) {
      showToast(err.message || 'Failed to delete produce', 'error');
    }
  };

  // Update Order Status
  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      await orderApi.updateStatus(orderId, newStatus);
      showToast(`Order status updated to ${newStatus}`, 'success');
      loadDashboardData();
    } catch (err) {
      showToast(err.message || 'Failed to update order status', 'error');
    }
  };

  if (!isFarmer) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center', maxWidth: '580px' }}>
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: '#f0fdf4',
            color: '#16a34a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem'
          }}
        >
          <Sprout size={40} />
        </div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
          Farmer Studio Access
        </h2>
        <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          This portal is reserved for registered farmers to list crops, manage inventory, and fulfill direct customer orders.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <button
            onClick={() => openAuthModal('login', 'farmer')}
            className="btn btn-secondary"
          >
            Farmer Login
          </button>
          <button
            onClick={() => openAuthModal('register', 'farmer')}
            className="btn btn-primary"
          >
            Register Your Farm
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '5rem' }}>
      {/* Top Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #14532d 0%, #166534 100%)',
          borderRadius: '24px',
          padding: '2.25rem',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.5rem',
          boxShadow: '0 12px 30px rgba(20, 83, 45, 0.25)',
          marginBottom: '2rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                padding: '4px 10px',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                textTransform: 'uppercase'
              }}
            >
              Verified Grower Portal
            </span>
            <span style={{ fontSize: '0.85rem', opacity: 0.9 }}>
              {currentUser?.location?.city ? `${currentUser.location.city}, ${currentUser.location.state || 'India'}` : 'Local Farm'}
            </span>
          </div>

          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'white', letterSpacing: '-0.02em' }}>
            {currentUser?.farmName || `${currentUser?.fullname}'s Farm`}
          </h1>
          <p style={{ opacity: 0.85, fontSize: '0.925rem', marginTop: '4px' }}>
            Manage your daily harvest listings and fulfill orders directly from your farm.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="btn btn-primary btn-lg"
          style={{ background: '#22c55e', color: '#052e16', fontWeight: 700 }}
        >
          <Plus size={20} />
          List New Harvest
        </button>
      </div>

      {/* KPI Cards Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2.5rem'
        }}
      >
        <div style={{ background: '#ffffff', borderRadius: '18px', padding: '1.25rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748b', fontSize: '0.85rem', marginBottom: '8px' }}>
            <span>Active Listings</span>
            <Package size={18} color="#16a34a" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f172a' }}>
            {stats.totalListings}
          </div>
        </div>

        <div style={{ background: '#ffffff', borderRadius: '18px', padding: '1.25rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748b', fontSize: '0.85rem', marginBottom: '8px' }}>
            <span>In Stock</span>
            <CheckCircle2 size={18} color="#22c55e" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#15803d' }}>
            {stats.inStock}
          </div>
        </div>

        <div style={{ background: '#ffffff', borderRadius: '18px', padding: '1.25rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748b', fontSize: '0.85rem', marginBottom: '8px' }}>
            <span>Out of Stock</span>
            <AlertCircle size={18} color="#ef4444" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#dc2626' }}>
            {stats.outOfStock}
          </div>
        </div>

        <div style={{ background: '#ffffff', borderRadius: '18px', padding: '1.25rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#64748b', fontSize: '0.85rem', marginBottom: '8px' }}>
            <span>Customer Orders</span>
            <ShoppingCart size={18} color="#d97706" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#b45309' }}>
            {orders.length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', marginBottom: '1.75rem' }}>
        <button
          onClick={() => setActiveTab('produce')}
          style={{
            padding: '10px 18px',
            fontWeight: 700,
            fontSize: '0.95rem',
            borderBottom: activeTab === 'produce' ? '3px solid #16a34a' : '3px solid transparent',
            color: activeTab === 'produce' ? '#15803d' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Sprout size={18} />
          My Produce Inventory ({produceList.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          style={{
            padding: '10px 18px',
            fontWeight: 700,
            fontSize: '0.95rem',
            borderBottom: activeTab === 'orders' ? '3px solid #16a34a' : '3px solid transparent',
            color: activeTab === 'orders' ? '#15803d' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Truck size={18} />
          Orders to Fulfill ({orders.length})
        </button>
      </div>

      {/* Tab 1: Produce Inventory */}
      {activeTab === 'produce' && (
        <div>
          {produceList.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '20px',
                padding: '4rem 1.5rem',
                textAlign: 'center',
                border: '1px dashed #cbd5e1'
              }}
            >
              <Package size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ fontSize: '1.25rem', color: '#0f172a', marginBottom: '8px' }}>
                You haven't listed any produce yet
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Share what fresh fruits, leafy greens, or root veggies you have ready for harvest.
              </p>
              <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
                <Plus size={16} /> List Your First Crop
              </button>
            </div>
          ) : (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '20px',
                border: '1px solid #e2e8f0',
                overflow: 'hidden',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
              }}
            >
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 600 }}>
                    <th style={{ padding: '14px 18px' }}>Crop / Produce</th>
                    <th style={{ padding: '14px 18px' }}>Category</th>
                    <th style={{ padding: '14px 18px' }}>Price</th>
                    <th style={{ padding: '14px 18px' }}>Current Stock</th>
                    <th style={{ padding: '14px 18px' }}>Status</th>
                    <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {produceList.map((item) => (
                    <tr
                      key={item._id}
                      style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={item.image || "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=100&q=80"}
                          alt={item.name}
                          style={{ width: '48px', height: '48px', borderRadius: '10px', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.name}</div>
                          {item.isOrganic && (
                            <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 600 }}>
                              🌿 100% Organic
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '14px 18px', color: '#475569' }}>
                        {item.category}
                      </td>
                      <td style={{ padding: '14px 18px', fontWeight: 700, color: '#15803d' }}>
                        ₹{item.price} <span style={{ fontSize: '0.75rem', fontWeight: 400, color: '#64748b' }}>/{item.unit}</span>
                      </td>
                      <td style={{ padding: '14px 18px', fontWeight: 600 }}>
                        {item.stock} {item.unit}
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <span
                          className={`badge ${item.stock > 0 && item.status === 'available' ? 'badge-status-available' : 'badge-status-out_of_stock'}`}
                        >
                          {item.stock > 0 && item.status === 'available' ? 'Available' : 'Out of Stock'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                        <button
                          onClick={() => handleOpenEdit(item)}
                          style={{ padding: '6px', color: '#475569', marginRight: '6px' }}
                          title="Edit"
                        >
                          <Edit3 size={17} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduce(item._id, item.name)}
                          style={{ padding: '6px', color: '#ef4444' }}
                          title="Delete"
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Customer Orders */}
      {activeTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '20px',
                padding: '4rem 1.5rem',
                textAlign: 'center',
                border: '1px dashed #cbd5e1'
              }}
            >
              <ShoppingCart size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ fontSize: '1.25rem', color: '#0f172a', marginBottom: '8px' }}>
                No customer orders received yet
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                When customers order your produce, they will show up here for you to prepare and dispatch.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order._id}
                style={{
                  background: '#ffffff',
                  borderRadius: '20px',
                  padding: '1.5rem',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                        Order #{order._id.slice(-6).toUpperCase()}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        · {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                      Buyer: {order.shippingAddress?.fullName || order.user?.fullname || 'Customer'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                      <MapPin size={13} color="#16a34a" />
                      <span>{order.shippingAddress?.street}, {order.shippingAddress?.city}</span>
                      <Phone size={13} style={{ marginLeft: '10px' }} />
                      <span>{order.shippingAddress?.phone}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Your Earnings</div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#15803d' }}>
                        ₹{order.farmerSubtotal}
                      </div>
                    </div>

                    {/* Status updater */}
                    <div>
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                        className="form-select"
                        style={{
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          background: order.orderStatus === 'delivered' ? '#dcfce7' : order.orderStatus === 'cancelled' ? '#fee2e2' : '#fef3c7',
                          color: order.orderStatus === 'delivered' ? '#15803d' : order.orderStatus === 'cancelled' ? '#dc2626' : '#b45309',
                          borderColor: 'transparent'
                        }}
                      >
                        <option value="placed">Placed</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="harvesting">Harvesting</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Items in this order */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        background: '#f8fafc',
                        borderRadius: '10px',
                        fontSize: '0.875rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={item.image || "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=60&q=80"}
                          alt={item.name}
                          style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }}
                        />
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{item.name}</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <span style={{ color: '#64748b' }}>
                          {item.quantity} {item.unit || 'kg'} × ₹{item.price}
                        </span>
                        <span style={{ fontWeight: 700, color: '#15803d' }}>
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add / Edit Produce Modal */}
      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
            animation: 'fadeIn 0.2s ease forwards'
          }}
          onClick={() => setIsModalOpen(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '560px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              padding: '2rem'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sprout size={24} color="#16a34a" />
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>
                  {editingProduce ? 'Edit Produce Listing' : 'List New Fresh Produce'}
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} style={{ color: '#94a3b8' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label className="form-label">Produce Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Heirloom Organic Tomatoes"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Leafy Greens">Leafy Greens</option>
                    <option value="Root Vegetables">Root Vegetables</option>
                    <option value="Herbs & Seasoning">Herbs & Seasoning</option>
                    <option value="Organic Staples">Organic Staples</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Selling Unit</label>
                  <select
                    className="form-select"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  >
                    <option value="kg">per kg</option>
                    <option value="500g">per 500g</option>
                    <option value="250g">per 250g</option>
                    <option value="bunch">per bunch</option>
                    <option value="piece">per piece</option>
                    <option value="dozen">per dozen</option>
                    <option value="box">per box</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="e.g. 45"
                    className="form-input"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Stock Quantity Available</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="e.g. 50"
                    className="form-input"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Upload Photo (ImageKit) or Enter Photo URL</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, imageFile: e.target.files[0] })}
                    className="form-input"
                    style={{ padding: '8px' }}
                  />
                  <input
                    type="url"
                    placeholder="Or paste an image URL (Unsplash, etc.)"
                    className="form-input"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Produce Description & Farming Methods</label>
                <textarea
                  placeholder="Grown without synthetic fertilizers, harvested daily at dawn..."
                  className="form-textarea"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem', background: '#f0fdf4', padding: '12px', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
                <input
                  type="checkbox"
                  id="organic-check"
                  checked={formData.isOrganic}
                  onChange={(e) => setFormData({ ...formData, isOrganic: e.target.checked })}
                  style={{ width: '18px', height: '18px', accentColor: '#16a34a' }}
                />
                <label htmlFor="organic-check" style={{ fontSize: '0.875rem', fontWeight: 600, color: '#14532d', cursor: 'pointer' }}>
                  🌱 100% Certified Chemical-Free / Organic Produce
                </label>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                >
                  {formLoading ? 'Saving...' : editingProduce ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
