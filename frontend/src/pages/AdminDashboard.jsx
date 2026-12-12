import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api';

// ─── HELPERS ────────────────────────────────────────────────────────────────────
function fmt(n) { return Number(n || 0).toLocaleString('en-IN'); }
function fmtCur(n) { return `₹${fmt(n)}`; }
function fmtDate(d) { return d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—'; }

const STATUS_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6', processing: '#8b5cf6',
  shipped: '#06b6d4', 'out-for-delivery': '#f97316', delivered: '#16a34a',
  cancelled: '#ef4444', open: '#ef4444', 'in-progress': '#f59e0b',
  resolved: '#16a34a', closed: '#6b7280'
};

function Badge({ status }) {
  return (
    <span style={{
      background: (STATUS_COLORS[status] || '#6b7280') + '22',
      color: STATUS_COLORS[status] || '#6b7280',
      border: `1px solid ${STATUS_COLORS[status] || '#6b7280'}44`,
      borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 600,
      textTransform: 'capitalize', whiteSpace: 'nowrap'
    }}>{status?.replace(/-/g,' ')}</span>
  );
}

function Spinner() {
  return <div style={{ textAlign:'center', padding: 40, color:'var(--text-muted)', fontSize: 14 }}>Loading…</div>;
}

function EmptyState({ message = 'No records found' }) {
  return <div style={{ textAlign:'center', padding: 40, color:'var(--text-muted)' }}>📭 {message}</div>;
}

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ background:'var(--bg-card)', borderRadius:12, padding:32, maxWidth:380, width:'90%', boxShadow:'0 20px 60px rgba(0,0,0,.3)' }}>
        <h3 style={{ margin:'0 0 12px', color:'var(--text-main)' }}>⚠️ Confirm Action</h3>
        <p style={{ color:'var(--text-muted)', margin:'0 0 24px', lineHeight:1.5 }}>{message}</p>
        <div style={{ display:'flex', gap:12, justifyContent:'flex-end' }}>
          <button onClick={onCancel} style={{ padding:'8px 20px', borderRadius:8, border:'1px solid var(--border)', background:'transparent', color:'var(--text-main)', cursor:'pointer' }}>Cancel</button>
          <button onClick={onConfirm} style={{ padding:'8px 20px', borderRadius:8, border:'none', background:'#ef4444', color:'#fff', cursor:'pointer', fontWeight:600 }}>Confirm</button>
        </div>
      </div>
    </div>
  );
}

// ─── STAT CARD ───────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color = '#16a34a' }) {
  return (
    <div style={{
      background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:12,
      padding:'20px 24px', display:'flex', alignItems:'center', gap:16,
      boxShadow:'0 2px 8px rgba(0,0,0,.06)'
    }}>
      <div style={{ width:52, height:52, borderRadius:12, background: color+'18', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, flexShrink:0 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize:24, fontWeight:700, color:'var(--text-main)' }}>{value}</div>
        <div style={{ fontSize:13, color:'var(--text-muted)', fontWeight:500 }}>{label}</div>
        {sub && <div style={{ fontSize:11, color: color, marginTop:2 }}>{sub}</div>}
      </div>
    </div>
  );
}

// ─── PAGINATION ──────────────────────────────────────────────────────────────────
function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div style={{ display:'flex', gap:8, justifyContent:'center', marginTop:16 }}>
      <button onClick={() => onChange(page-1)} disabled={page<=1} style={{ padding:'6px 14px', borderRadius:8, border:'1px solid var(--border)', background:page<=1?'var(--bg-secondary)':'var(--bg-card)', color:'var(--text-main)', cursor:page<=1?'not-allowed':'pointer' }}>‹ Prev</button>
      <span style={{ padding:'6px 14px', color:'var(--text-muted)', fontSize:13 }}>Page {page} of {pages}</span>
      <button onClick={() => onChange(page+1)} disabled={page>=pages} style={{ padding:'6px 14px', borderRadius:8, border:'1px solid var(--border)', background:page>=pages?'var(--bg-secondary)':'var(--bg-card)', color:'var(--text-main)', cursor:page>=pages?'not-allowed':'pointer' }}>Next ›</button>
    </div>
  );
}

// ─── SECTION: OVERVIEW ───────────────────────────────────────────────────────────
function OverviewTab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getDashboard().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (!data) return <EmptyState message="Failed to load dashboard" />;

  const { stats, recentOrders = [], ordersByStatus = [] } = data;

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:16, marginBottom:32 }}>
        <StatCard icon="👥" label="Total Customers" value={fmt(stats.totalUsers)} color="#3b82f6" />
        <StatCard icon="🌾" label="Total Farmers" value={fmt(stats.totalFarmers)} color="#16a34a" />
        <StatCard icon="📦" label="Total Orders" value={fmt(stats.totalOrders)} color="#8b5cf6" />
        <StatCard icon="💰" label="Platform Revenue" value={fmtCur(stats.totalRevenue)} color="#f59e0b" />
        <StatCard icon="🥦" label="Produce Listings" value={fmt(stats.totalProduce)} color="#06b6d4" />
        <StatCard icon="⭐" label="Reviews" value={fmt(stats.totalReviews)} color="#f97316" />
        <StatCard icon="🎫" label="Open Tickets" value={fmt(stats.openTickets)} color="#ef4444" />
        <StatCard icon="🚫" label="Banned Users" value={fmt(stats.bannedUsers)} color="#6b7280" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
        {/* Recent Orders */}
        <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:12, padding:20 }}>
          <h3 style={{ margin:'0 0 16px', color:'var(--text-main)', fontSize:16 }}>🕒 Recent Orders</h3>
          {recentOrders.length === 0 ? <EmptyState /> : (
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {recentOrders.map(o => (
                <div key={o._id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:'var(--text-main)' }}>{o.user?.fullname || 'Unknown'}</div>
                    <div style={{ fontSize:11, color:'var(--text-muted)' }}>{fmtDate(o.createdAt)}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:13, fontWeight:700, color:'#16a34a' }}>{fmtCur(o.totalAmount)}</div>
                    <Badge status={o.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orders by Status */}
        <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:12, padding:20 }}>
          <h3 style={{ margin:'0 0 16px', color:'var(--text-main)', fontSize:16 }}>📊 Orders by Status</h3>
          {ordersByStatus.length === 0 ? <EmptyState /> : (
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {ordersByStatus.map(s => {
                const pct = stats.totalOrders > 0 ? Math.round((s.count / stats.totalOrders) * 100) : 0;
                return (
                  <div key={s._id}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                      <span style={{ fontSize:13, textTransform:'capitalize', color:'var(--text-main)' }}>{s._id?.replace(/-/g,' ')}</span>
                      <span style={{ fontSize:13, fontWeight:600, color:'var(--text-main)' }}>{s.count} ({pct}%)</span>
                    </div>
                    <div style={{ height:8, borderRadius:4, background:'var(--border)', overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background: STATUS_COLORS[s._id] || '#16a34a', borderRadius:4, transition:'width .3s' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── SECTION: USERS ──────────────────────────────────────────────────────────────
function UsersTab() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback((p = 1) => {
    setLoading(true);
    const params = { page: p, limit: 15 };
    if (search) params.search = search;
    if (status !== 'all') params.status = status;
    adminApi.getUsers(params).then(d => {
      setUsers(d.users || []); setTotal(d.total || 0); setPage(d.page || 1); setPages(d.pages || 1);
    }).catch(console.error).finally(() => setLoading(false));
  }, [search, status]);

  useEffect(() => { load(1); }, [load]);

  const toggleBan = (u) => {
    const action = u.isBanned ? 'Unban' : 'Ban';
    setConfirm({
      message: `${action} user "${u.fullname}" (${u.email})?`,
      onConfirm: () => {
        adminApi.updateUserStatus(u._id, { isBanned: !u.isBanned }).then(() => load(page)).catch(console.error);
        setConfirm(null);
      }
    });
  };

  const deleteUser = (u) => {
    setConfirm({
      message: `Permanently delete user "${u.fullname}"? This will also delete all their orders and reviews.`,
      onConfirm: () => {
        adminApi.deleteUser(u._id).then(() => load(page)).catch(console.error);
        setConfirm(null);
      }
    });
  };

  return (
    <div>
      {confirm && <ConfirmModal {...confirm} onCancel={() => setConfirm(null)} />}
      <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key==='Enter' && load(1)} placeholder="Search name or email…" style={inputStyle} />
        <select value={status} onChange={e => setStatus(e.target.value)} style={selectStyle}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="banned">Banned</option>
        </select>
        <button onClick={() => load(1)} style={btnStyle}>Search</button>
        <span style={{ alignSelf:'center', color:'var(--text-muted)', fontSize:13 }}>{total} users</span>
      </div>

      {loading ? <Spinner /> : users.length === 0 ? <EmptyState /> : (
        <div style={{ overflowX:'auto' }}>
          <table style={tableStyle}>
            <thead><tr style={{ background:'var(--bg-secondary)' }}>
              {['Name','Email','Joined','Orders','Status','Actions'].map(h => <th key={h} style={thStyle}>{h}</th>)}
            </tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderBottom:'1px solid var(--border)' }}>
                  <td style={tdStyle}><strong style={{ color:'var(--text-main)' }}>{u.fullname}</strong></td>
                  <td style={tdStyle}><span style={{ color:'var(--text-muted)', fontSize:13 }}>{u.email}</span></td>
                  <td style={tdStyle}><span style={{ color:'var(--text-muted)', fontSize:12 }}>{fmtDate(u.createdAt)}</span></td>
                  <td style={tdStyle}>{u.phone || '—'}</td>
                  <td style={tdStyle}><Badge status={u.isBanned ? 'banned' : 'active'} /></td>
                  <td style={tdStyle}>
                    <div style={{ display:'flex', gap:8 }}>
                      <button onClick={() => toggleBan(u)} style={{ ...smallBtn, background: u.isBanned ? '#16a34a22' : '#f5911222', color: u.isBanned ? '#16a34a' : '#f59112' }}>
                        {u.isBanned ? '✓ Unban' : '⛔ Ban'}
                      </button>
                      <button onClick={() => deleteUser(u)} style={{ ...smallBtn, background:'#ef444422', color:'#ef4444' }}>🗑 Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={p => load(p)} />
    </div>
  );
}

// ─── SECTION: FARMERS ────────────────────────────────────────────────────────────
function FarmersTab() {
  const [farmers, setFarmers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [verified, setVerified] = useState('all');
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback((p = 1) => {
    setLoading(true);
    const params = { page: p, limit: 15 };
    if (search) params.search = search;
    if (verified !== 'all') params.verified = verified;
    adminApi.getFarmers(params).then(d => {
      setFarmers(d.farmers || []); setTotal(d.total || 0); setPage(d.page || 1); setPages(d.pages || 1);
    }).catch(console.error).finally(() => setLoading(false));
  }, [search, verified]);

  useEffect(() => { load(1); }, [load]);

  const toggleVerify = (f) => {
    const action = f.isVerified ? 'Unverify' : 'Verify';
    setConfirm({
      message: `${action} farmer "${f.farmName || f.fullname}"?`,
      onConfirm: () => {
        adminApi.updateFarmerVerification(f._id, !f.isVerified).then(() => load(page)).catch(console.error);
        setConfirm(null);
      }
    });
  };

  const deleteFarmer = (f) => {
    setConfirm({
      message: `Permanently delete farmer "${f.farmName || f.fullname}" and all their produce listings?`,
      onConfirm: () => {
        adminApi.deleteFarmer(f._id).then(() => load(page)).catch(console.error);
        setConfirm(null);
      }
    });
  };

  return (
    <div>
      {confirm && <ConfirmModal {...confirm} onCancel={() => setConfirm(null)} />}
      <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key==='Enter' && load(1)} placeholder="Search farm or email…" style={inputStyle} />
        <select value={verified} onChange={e => setVerified(e.target.value)} style={selectStyle}>
          <option value="all">All</option>
          <option value="true">Verified</option>
          <option value="false">Unverified</option>
        </select>
        <button onClick={() => load(1)} style={btnStyle}>Search</button>
        <span style={{ alignSelf:'center', color:'var(--text-muted)', fontSize:13 }}>{total} farmers</span>
      </div>

      {loading ? <Spinner /> : farmers.length === 0 ? <EmptyState /> : (
        <div style={{ overflowX:'auto' }}>
          <table style={tableStyle}>
            <thead><tr style={{ background:'var(--bg-secondary)' }}>
              {['Farm Name','Email','Location','Produce','Verified','Actions'].map(h => <th key={h} style={thStyle}>{h}</th>)}
            </tr></thead>
            <tbody>
              {farmers.map(f => (
                <tr key={f._id} style={{ borderBottom:'1px solid var(--border)' }}>
                  <td style={tdStyle}><strong style={{ color:'var(--text-main)' }}>{f.farmName || f.fullname}</strong></td>
                  <td style={tdStyle}><span style={{ color:'var(--text-muted)', fontSize:13 }}>{f.email}</span></td>
                  <td style={tdStyle}><span style={{ color:'var(--text-muted)', fontSize:12 }}>{f.farmAddress?.city || '—'}</span></td>
                  <td style={tdStyle}><span style={{ background:'#16a34a22', color:'#16a34a', borderRadius:12, padding:'2px 8px', fontSize:12 }}>{f.produceCount || 0} items</span></td>
                  <td style={tdStyle}><Badge status={f.isVerified ? 'verified' : 'unverified'} /></td>
                  <td style={tdStyle}>
                    <div style={{ display:'flex', gap:8 }}>
                      <button onClick={() => toggleVerify(f)} style={{ ...smallBtn, background: f.isVerified ? '#f5911222' : '#16a34a22', color: f.isVerified ? '#f59112' : '#16a34a' }}>
                        {f.isVerified ? '✗ Unverify' : '✓ Verify'}
                      </button>
                      <button onClick={() => deleteFarmer(f)} style={{ ...smallBtn, background:'#ef444422', color:'#ef4444' }}>🗑 Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={p => load(p)} />
    </div>
  );
}

// ─── SECTION: ORDERS ─────────────────────────────────────────────────────────────
function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback((p = 1) => {
    setLoading(true);
    const params = { page: p, limit: 15 };
    if (statusFilter !== 'all') params.status = statusFilter;
    adminApi.getOrders(params).then(d => {
      setOrders(d.orders || []); setTotal(d.total || 0); setPage(d.page || 1); setPages(d.pages || 1);
    }).catch(console.error).finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => { load(1); }, [load]);

  const updateStatus = (id, newStatus) => {
    setUpdatingId(id);
    adminApi.updateOrderStatus(id, newStatus).then(() => load(page)).catch(console.error).finally(() => setUpdatingId(null));
  };

  const ORDER_STATUSES = ['pending','confirmed','processing','shipped','out-for-delivery','delivered','cancelled'];

  return (
    <div>
      <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={selectStyle}>
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.replace(/-/g,' ')}</option>)}
        </select>
        <span style={{ alignSelf:'center', color:'var(--text-muted)', fontSize:13 }}>{total} orders</span>
      </div>

      {loading ? <Spinner /> : orders.length === 0 ? <EmptyState /> : (
        <div style={{ overflowX:'auto' }}>
          <table style={tableStyle}>
            <thead><tr style={{ background:'var(--bg-secondary)' }}>
              {['Order ID','Customer','Date','Amount','Status','Change Status'].map(h => <th key={h} style={thStyle}>{h}</th>)}
            </tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id} style={{ borderBottom:'1px solid var(--border)' }}>
                  <td style={tdStyle}><span style={{ fontFamily:'monospace', fontSize:11, color:'var(--text-muted)' }}>#{o._id.slice(-8).toUpperCase()}</span></td>
                  <td style={tdStyle}><strong style={{ color:'var(--text-main)', fontSize:13 }}>{o.user?.fullname || 'N/A'}</strong><br/><span style={{ color:'var(--text-muted)', fontSize:11 }}>{o.user?.email}</span></td>
                  <td style={tdStyle}><span style={{ fontSize:12, color:'var(--text-muted)' }}>{fmtDate(o.createdAt)}</span></td>
                  <td style={tdStyle}><strong style={{ color:'#16a34a' }}>{fmtCur(o.totalAmount)}</strong></td>
                  <td style={tdStyle}><Badge status={o.status} /></td>
                  <td style={tdStyle}>
                    <select
                      value={o.status}
                      disabled={updatingId === o._id}
                      onChange={e => updateStatus(o._id, e.target.value)}
                      style={{ ...selectStyle, fontSize:12, padding:'4px 8px' }}
                    >
                      {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.replace(/-/g,' ')}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={p => load(p)} />
    </div>
  );
}

// ─── SECTION: PRODUCE ────────────────────────────────────────────────────────────
function ProduceTab() {
  const [produce, setProduce] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback((p = 1) => {
    setLoading(true);
    const params = { page: p, limit: 15 };
    if (search) params.search = search;
    adminApi.getProduce(params).then(d => {
      setProduce(d.produce || []); setTotal(d.total || 0); setPage(d.page || 1); setPages(d.pages || 1);
    }).catch(console.error).finally(() => setLoading(false));
  }, [search]);

  useEffect(() => { load(1); }, [load]);

  const deleteProduce = (p) => {
    setConfirm({
      message: `Remove listing "${p.name}"? All associated reviews will also be deleted.`,
      onConfirm: () => {
        adminApi.deleteProduce(p._id).then(() => load(page)).catch(console.error);
        setConfirm(null);
      }
    });
  };

  return (
    <div>
      {confirm && <ConfirmModal {...confirm} onCancel={() => setConfirm(null)} />}
      <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key==='Enter' && load(1)} placeholder="Search produce name…" style={inputStyle} />
        <button onClick={() => load(1)} style={btnStyle}>Search</button>
        <span style={{ alignSelf:'center', color:'var(--text-muted)', fontSize:13 }}>{total} listings</span>
      </div>

      {loading ? <Spinner /> : produce.length === 0 ? <EmptyState /> : (
        <div style={{ overflowX:'auto' }}>
          <table style={tableStyle}>
            <thead><tr style={{ background:'var(--bg-secondary)' }}>
              {['Product','Farmer','Category','Price/kg','Stock','Actions'].map(h => <th key={h} style={thStyle}>{h}</th>)}
            </tr></thead>
            <tbody>
              {produce.map(p => (
                <tr key={p._id} style={{ borderBottom:'1px solid var(--border)' }}>
                  <td style={tdStyle}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      {p.imageUrl && <img src={p.imageUrl} alt={p.name} style={{ width:36, height:36, borderRadius:6, objectFit:'cover' }} />}
                      <strong style={{ color:'var(--text-main)', fontSize:13 }}>{p.name}</strong>
                    </div>
                  </td>
                  <td style={tdStyle}><span style={{ color:'var(--text-muted)', fontSize:12 }}>{p.farmer?.farmName || '—'}</span></td>
                  <td style={tdStyle}><span style={{ background:'#06b6d422', color:'#06b6d4', borderRadius:12, padding:'2px 8px', fontSize:12 }}>{p.category}</span></td>
                  <td style={tdStyle}><strong style={{ color:'#16a34a' }}>{fmtCur(p.price)}</strong></td>
                  <td style={tdStyle}><span style={{ color: p.stock > 0 ? '#16a34a' : '#ef4444', fontWeight:600 }}>{p.stock > 0 ? `${p.stock} kg` : 'Out of stock'}</span></td>
                  <td style={tdStyle}>
                    <button onClick={() => deleteProduce(p)} style={{ ...smallBtn, background:'#ef444422', color:'#ef4444' }}>🗑 Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={p => load(p)} />
    </div>
  );
}

// ─── SECTION: REVIEWS ────────────────────────────────────────────────────────────
function ReviewsTab() {
  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback((p = 1) => {
    setLoading(true);
    adminApi.getReviews({ page: p, limit: 15 }).then(d => {
      setReviews(d.reviews || []); setTotal(d.total || 0); setPage(d.page || 1); setPages(d.pages || 1);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(1); }, [load]);

  const deleteReview = (r) => {
    setConfirm({
      message: `Delete this review by "${r.user?.fullname}"?`,
      onConfirm: () => {
        adminApi.deleteReview(r._id).then(() => load(page)).catch(console.error);
        setConfirm(null);
      }
    });
  };

  return (
    <div>
      {confirm && <ConfirmModal {...confirm} onCancel={() => setConfirm(null)} />}
      <div style={{ marginBottom:16, color:'var(--text-muted)', fontSize:13 }}>{total} reviews</div>

      {loading ? <Spinner /> : reviews.length === 0 ? <EmptyState /> : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {reviews.map(r => (
            <div key={r._id} style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:10, padding:16, display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16 }}>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
                  <span style={{ fontWeight:700, color:'var(--text-main)', fontSize:14 }}>{r.user?.fullname || 'Anonymous'}</span>
                  <span style={{ color:'var(--text-muted)', fontSize:12 }}>on <strong>{r.vegetable?.name || 'Unknown'}</strong></span>
                  <span style={{ marginLeft:'auto', color:'var(--text-muted)', fontSize:11 }}>{fmtDate(r.createdAt)}</span>
                </div>
                <div style={{ display:'flex', gap:2, marginBottom:6 }}>
                  {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= r.rating ? '#f59e0b' : '#d1d5db', fontSize:16 }}>★</span>)}
                  <span style={{ marginLeft:4, color:'var(--text-muted)', fontSize:12, alignSelf:'center' }}>({r.rating}/5)</span>
                </div>
                {r.comment && <p style={{ color:'var(--text-muted)', fontSize:13, margin:0, lineHeight:1.5 }}>{r.comment}</p>}
              </div>
              <button onClick={() => deleteReview(r)} style={{ ...smallBtn, background:'#ef444422', color:'#ef4444', flexShrink:0 }}>🗑 Delete</button>
            </div>
          ))}
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={p => load(p)} />
    </div>
  );
}

// ─── SECTION: SUPPORT ────────────────────────────────────────────────────────────
function SupportTab() {
  const [tickets, setTickets] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  const load = useCallback((p = 1) => {
    setLoading(true);
    const params = { page: p, limit: 10 };
    if (statusFilter !== 'all') params.status = statusFilter;
    adminApi.getSupportTickets(params).then(d => {
      setTickets(d.tickets || []); setTotal(d.total || 0); setPage(d.page || 1); setPages(d.pages || 1);
    }).catch(console.error).finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => { load(1); }, [load]);

  const updateStatus = (ticketId, status) => {
    adminApi.updateTicketStatus(ticketId, status).then(() => {
      load(page);
      if (selected && selected._id === ticketId) setSelected(prev => ({ ...prev, status }));
    }).catch(console.error);
  };

  const sendReply = () => {
    if (!replyText.trim() || !selected) return;
    setReplyLoading(true);
    adminApi.replyToTicket(selected._id, replyText).then(d => {
      setSelected(d.ticket);
      setReplyText('');
      load(page);
    }).catch(console.error).finally(() => setReplyLoading(false));
  };

  const TICKET_STATUSES = ['open','in-progress','resolved','closed'];

  return (
    <div style={{ display:'grid', gridTemplateColumns: selected ? '1fr 1.2fr' : '1fr', gap:20 }}>
      {/* Ticket List */}
      <div>
        <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={selectStyle}>
            <option value="all">All Tickets</option>
            {TICKET_STATUSES.map(s => <option key={s} value={s}>{s.replace(/-/g,' ')}</option>)}
          </select>
          <span style={{ alignSelf:'center', color:'var(--text-muted)', fontSize:13 }}>{total} tickets</span>
        </div>

        {loading ? <Spinner /> : tickets.length === 0 ? <EmptyState /> : (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {tickets.map(t => (
              <div
                key={t._id}
                onClick={() => setSelected(t)}
                style={{ background: selected?._id===t._id ? 'var(--primary-50,#f0fdf4)' : 'var(--bg-card)', border:`1px solid ${selected?._id===t._id ? '#16a34a' : 'var(--border)'}`, borderRadius:10, padding:'12px 16px', cursor:'pointer', transition:'all .2s' }}
              >
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4 }}>
                  <strong style={{ color:'var(--text-main)', fontSize:13 }}>{t.subject || t.category}</strong>
                  <Badge status={t.status} />
                </div>
                <div style={{ display:'flex', justifyContent:'space-between' }}>
                  <span style={{ color:'var(--text-muted)', fontSize:12 }}>{t.user?.fullname || t.name}</span>
                  <span style={{ color:'var(--text-muted)', fontSize:11 }}>{fmtDate(t.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        <Pagination page={page} pages={pages} onChange={p => load(p)} />
      </div>

      {/* Ticket Detail */}
      {selected && (
        <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:12, padding:20, display:'flex', flexDirection:'column', gap:16, maxHeight:600, overflow:'hidden' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div>
              <h3 style={{ margin:'0 0 4px', color:'var(--text-main)', fontSize:16 }}>{selected.subject || selected.category}</h3>
              <div style={{ color:'var(--text-muted)', fontSize:12 }}>From: {selected.user?.fullname || selected.name} ({selected.user?.email || selected.email})</div>
            </div>
            <button onClick={() => setSelected(null)} style={{ background:'transparent', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:20 }}>×</button>
          </div>

          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {TICKET_STATUSES.map(s => (
              <button key={s} onClick={() => updateStatus(selected._id, s)} style={{
                padding:'4px 12px', borderRadius:20, border:'none', cursor:'pointer', fontSize:12, fontWeight:600,
                background: selected.status===s ? STATUS_COLORS[s] : 'var(--bg-secondary)',
                color: selected.status===s ? '#fff' : 'var(--text-muted)'
              }}>{s.replace(/-/g,' ')}</button>
            ))}
          </div>

          <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:10 }}>
            {/* Original message */}
            <div style={{ background:'var(--bg-secondary)', borderRadius:8, padding:12 }}>
              <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:4 }}>User's message</div>
              <p style={{ margin:0, color:'var(--text-main)', fontSize:13, lineHeight:1.5 }}>{selected.message || selected.description}</p>
            </div>
            {/* Replies */}
            {(selected.replies || []).map((reply, i) => (
              <div key={i} style={{ background: reply.sender==='admin' ? '#16a34a10' : 'var(--bg-secondary)', border:`1px solid ${reply.sender==='admin' ? '#16a34a33' : 'var(--border)'}`, borderRadius:8, padding:12 }}>
                <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:4 }}>
                  <strong style={{ color: reply.sender==='admin' ? '#16a34a' : 'var(--text-main)' }}>{reply.sender==='admin' ? '🛡️ Admin' : '👤 User'}</strong>
                  &nbsp;·&nbsp;{fmtDate(reply.createdAt)}
                </div>
                <p style={{ margin:0, color:'var(--text-main)', fontSize:13, lineHeight:1.5 }}>{reply.message}</p>
              </div>
            ))}
          </div>

          {/* Reply Box */}
          <div style={{ borderTop:'1px solid var(--border)', paddingTop:12 }}>
            <textarea
              value={replyText} onChange={e => setReplyText(e.target.value)}
              placeholder="Type your admin reply…"
              rows={3}
              style={{ width:'100%', boxSizing:'border-box', background:'var(--bg-secondary)', border:'1px solid var(--border)', borderRadius:8, padding:'8px 12px', color:'var(--text-main)', fontSize:13, resize:'vertical' }}
            />
            <button onClick={sendReply} disabled={!replyText.trim() || replyLoading} style={{ ...btnStyle, marginTop:8, width:'100%', justifyContent:'center', opacity: (!replyText.trim() || replyLoading) ? 0.5 : 1 }}>
              {replyLoading ? 'Sending…' : '📤 Send Reply'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SECTION: REVENUE ────────────────────────────────────────────────────────────
function RevenueTab() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState('monthly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminApi.getRevenue(range).then(setData).catch(console.error).finally(() => setLoading(false));
  }, [range]);

  if (loading) return <Spinner />;
  if (!data) return <EmptyState message="Failed to load revenue data" />;

  const { revenueByPeriod = [], topProduce = [] } = data;
  const maxRevenue = Math.max(...revenueByPeriod.map(r => r.revenue), 1);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
      <div style={{ display:'flex', gap:12 }}>
        {['daily','monthly'].map(r => (
          <button key={r} onClick={() => setRange(r)} style={{
            padding:'6px 18px', borderRadius:20, border:'none', cursor:'pointer', fontWeight:600, fontSize:13,
            background: range===r ? '#16a34a' : 'var(--bg-secondary)', color: range===r ? '#fff' : 'var(--text-muted)'
          }}>{r.charAt(0).toUpperCase()+r.slice(1)}</button>
        ))}
      </div>

      {/* Revenue Chart */}
      <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:12, padding:20 }}>
        <h3 style={{ margin:'0 0 20px', color:'var(--text-main)', fontSize:16 }}>📈 Revenue ({range})</h3>
        {revenueByPeriod.length === 0 ? <EmptyState message="No revenue data yet" /> : (
          <div style={{ overflowX:'auto' }}>
            <div style={{ display:'flex', alignItems:'flex-end', gap:8, minWidth: revenueByPeriod.length * 60, height:200 }}>
              {revenueByPeriod.map((r, i) => {
                const h = Math.max((r.revenue / maxRevenue) * 180, 4);
                return (
                  <div key={i} style={{ display:'flex', flexDirection:'column', alignItems:'center', flex:1, minWidth:50 }}>
                    <div style={{ color:'#16a34a', fontSize:10, marginBottom:2, fontWeight:600 }}>{fmtCur(r.revenue)}</div>
                    <div style={{ width:'100%', height:h, background:'linear-gradient(180deg,#16a34a,#22c55e)', borderRadius:'4px 4px 0 0', transition:'height .3s' }} />
                    <div style={{ fontSize:9, color:'var(--text-muted)', marginTop:4, textAlign:'center', transform:'rotate(-30deg)', transformOrigin:'top center', whiteSpace:'nowrap' }}>{r._id}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Revenue Table */}
      {revenueByPeriod.length > 0 && (
        <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:12, padding:20 }}>
          <h3 style={{ margin:'0 0 16px', color:'var(--text-main)', fontSize:16 }}>📋 Revenue Breakdown</h3>
          <div style={{ overflowX:'auto' }}>
            <table style={tableStyle}>
              <thead><tr style={{ background:'var(--bg-secondary)' }}>
                {['Period','Orders','Revenue'].map(h => <th key={h} style={thStyle}>{h}</th>)}
              </tr></thead>
              <tbody>
                {revenueByPeriod.map((r, i) => (
                  <tr key={i} style={{ borderBottom:'1px solid var(--border)' }}>
                    <td style={tdStyle}><strong style={{ color:'var(--text-main)' }}>{r._id}</strong></td>
                    <td style={tdStyle}>{r.orderCount}</td>
                    <td style={tdStyle}><strong style={{ color:'#16a34a', fontSize:15 }}>{fmtCur(r.revenue)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Top Products */}
      {topProduce.length > 0 && (
        <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:12, padding:20 }}>
          <h3 style={{ margin:'0 0 16px', color:'var(--text-main)', fontSize:16 }}>🏆 Top Selling Produce</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {topProduce.map((p, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                <div style={{ width:28, height:28, borderRadius:'50%', background:'#16a34a22', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, color:'#16a34a', fontSize:13 }}>#{i+1}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, color:'var(--text-main)', fontSize:13 }}>{p.name}</div>
                  <div style={{ color:'var(--text-muted)', fontSize:12 }}>{p.totalSold} kg sold</div>
                </div>
                <strong style={{ color:'#16a34a' }}>{fmtCur(p.revenue)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SHARED STYLES ───────────────────────────────────────────────────────────────
const inputStyle = { padding:'8px 14px', borderRadius:8, border:'1px solid var(--border)', background:'var(--bg-secondary)', color:'var(--text-main)', fontSize:13, outline:'none', minWidth:200 };
const selectStyle = { padding:'8px 14px', borderRadius:8, border:'1px solid var(--border)', background:'var(--bg-secondary)', color:'var(--text-main)', fontSize:13, outline:'none', cursor:'pointer' };
const btnStyle = { padding:'8px 18px', borderRadius:8, border:'none', background:'#16a34a', color:'#fff', fontWeight:600, cursor:'pointer', fontSize:13, display:'flex', alignItems:'center', gap:6 };
const smallBtn = { padding:'4px 12px', borderRadius:6, border:'none', cursor:'pointer', fontSize:12, fontWeight:600 };
const tableStyle = { width:'100%', borderCollapse:'collapse', fontSize:13 };
const thStyle = { padding:'10px 14px', textAlign:'left', fontWeight:600, color:'var(--text-muted)', fontSize:12, whiteSpace:'nowrap' };
const tdStyle = { padding:'12px 14px', verticalAlign:'middle' };

// ─── MAIN ADMIN DASHBOARD ────────────────────────────────────────────────────────
const TABS = [
  { id:'overview', label:'📊 Overview' },
  { id:'users', label:'👥 Users' },
  { id:'farmers', label:'🌾 Farmers' },
  { id:'orders', label:'📦 Orders' },
  { id:'produce', label:'🥦 Produce' },
  { id:'reviews', label:'⭐ Reviews' },
  { id:'support', label:'🎫 Support' },
  { id:'revenue', label:'💰 Revenue' },
];

// ─── ADMIN LOGIN CARD ─────────────────────────────────────────────────────────
function AdminLoginScreen() {
  const { login, currentUser, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@farmfresh.local');
  const [password, setPassword] = useState('Admin@FFC2024');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(email, password, 'user');
      const account = res.user || res.account;
      if (account?.role !== 'admin') {
        setError('This account does not have administrator privileges.');
      }
    } catch (err) {
      setError(err.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  if (currentUser && !isAdmin) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)', padding: 20 }}>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: '36px 32px', maxWidth: 440, width: '100%', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🚫</div>
          <h2 style={{ margin: '0 0 8px', color: 'var(--text-main)', fontSize: 22, fontWeight: 700 }}>Access Denied</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: '0 0 24px', lineHeight: 1.5 }}>
            You are signed in as <strong>{currentUser.fullname || currentUser.email}</strong>, which does not have administrative rights.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button onClick={() => navigate('/')} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-main)', cursor: 'pointer', fontWeight: 600 }}>
              ← Return Home
            </button>
            <button onClick={logout} style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: '#ef4444', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)', padding: 20 }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 20, padding: '40px 36px', maxWidth: 420, width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: '#16a34a22', color: '#16a34a', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, marginBottom: 12 }}>
            🛡️
          </div>
          <h2 style={{ margin: '0 0 6px', color: 'var(--text-main)', fontSize: 24, fontWeight: 800 }}>Admin Console</h2>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>Sign in to manage Farm-Fresh-Connect platform</p>
        </div>

        {error && (
          <div style={{ background: '#ef444418', border: '1px solid #ef444444', color: '#ef4444', borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Admin Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ ...btnStyle, width: '100%', justifyContent: 'center', padding: '12px', fontSize: 14, marginTop: 8 }}
          >
            {loading ? 'Authenticating…' : '🔐 Sign In to Admin Panel'}
          </button>
        </form>

        <div style={{ marginTop: 24, padding: 12, background: 'var(--bg-secondary)', borderRadius: 10, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
          <div>Default Admin Credentials:</div>
          <strong style={{ color: 'var(--text-main)' }}>admin@farmfresh.local</strong> / <strong style={{ color: 'var(--text-main)' }}>Admin@FFC2024</strong>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button onClick={() => navigate('/')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13 }}>
            ← Back to Marketplace
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { currentUser, isAdmin, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>
        <Spinner />
      </div>
    );
  }

  if (!currentUser || !isAdmin) {
    return <AdminLoginScreen />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:'var(--bg-main)' }}>
      {/* Sidebar */}
      <aside style={{
        width:240, minHeight:'100vh', background:'#0f172a', color:'#e2e8f0',
        display:'flex', flexDirection:'column', flexShrink:0, position:'sticky', top:0
      }}>
        {/* Brand */}
        <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid #1e293b' }}>
          <div style={{ fontSize:20, fontWeight:800, color:'#22c55e', letterSpacing:-0.5 }}>🌱 FFC Admin</div>
          <div style={{ fontSize:12, color:'#64748b', marginTop:4 }}>Farm-Fresh-Connect</div>
        </div>

        {/* Admin Info */}
        <div style={{ padding:'16px 20px', borderBottom:'1px solid #1e293b', display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:36, height:36, borderRadius:'50%', background:'#16a34a', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, color:'#fff', flexShrink:0 }}>
            {currentUser.fullname?.[0]?.toUpperCase() || 'A'}
          </div>
          <div>
            <div style={{ fontWeight:600, fontSize:13, color:'#e2e8f0' }}>{currentUser.fullname}</div>
            <div style={{ fontSize:11, color:'#22c55e' }}>Administrator</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'12px 0' }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                width:'100%', textAlign:'left', padding:'10px 20px', border:'none', cursor:'pointer',
                background: activeTab===tab.id ? '#16a34a18' : 'transparent',
                color: activeTab===tab.id ? '#22c55e' : '#94a3b8',
                borderLeft: activeTab===tab.id ? '3px solid #22c55e' : '3px solid transparent',
                fontWeight: activeTab===tab.id ? 600 : 400, fontSize:14, transition:'all .15s'
              }}
            >{tab.label}</button>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding:'16px 20px', borderTop:'1px solid #1e293b' }}>
          <button onClick={() => navigate('/')} style={{ width:'100%', padding:'8px', borderRadius:8, border:'1px solid #1e293b', background:'transparent', color:'#64748b', cursor:'pointer', fontSize:12, marginBottom:8 }}>
            ← Back to Site
          </button>
          <button onClick={handleLogout} style={{ width:'100%', padding:'8px', borderRadius:8, border:'none', background:'#ef444422', color:'#ef4444', cursor:'pointer', fontSize:12, fontWeight:600 }}>
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex:1, padding:'28px 32px', overflowY:'auto', minWidth:0 }}>
        {/* Header */}
        <div style={{ marginBottom:28 }}>
          <h1 style={{ margin:0, fontSize:24, fontWeight:800, color:'var(--text-main)' }}>
            {TABS.find(t=>t.id===activeTab)?.label || 'Admin Panel'}
          </h1>
          <p style={{ margin:'4px 0 0', color:'var(--text-muted)', fontSize:14 }}>
            Manage your Farm-Fresh-Connect platform
          </p>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'users' && <UsersTab />}
          {activeTab === 'farmers' && <FarmersTab />}
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'produce' && <ProduceTab />}
          {activeTab === 'reviews' && <ReviewsTab />}
          {activeTab === 'support' && <SupportTab />}
          {activeTab === 'revenue' && <RevenueTab />}
        </div>
      </main>
    </div>
  );
}

