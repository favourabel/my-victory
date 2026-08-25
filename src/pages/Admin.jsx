import { useState, useEffect, useCallback, createContext, useContext, useRef } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { format, formatDistanceToNow } from 'date-fns';
import { useDropzone } from 'react-dropzone';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import {
  IoGrid, IoBag, IoLayers, IoCart, IoSettings, IoMenu, IoClose,
  IoChevronBack, IoChevronForward, IoNotifications, IoSunny, IoMoon,
  IoLogOut, IoPersonCircle, IoAdd, IoCreate, IoTrash, IoSearch,
  IoStar, IoStarOutline, IoCloudUpload, IoCheckmarkCircle,
  IoAlertCircle, IoWarning, IoInformationCircle, IoEye, IoEyeOff,
  IoMail, IoLockClosed, IoCash, IoBagHandle, IoPeople
} from 'react-icons/io5';

// ═══════════════════════════════════════════════════════════════════
//  API SETUP
// ═══════════════════════════════════════════════════════════════════

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminData');
      window.location.href = '/admin/login'; // ✅ Corrected path
    }
    return Promise.reject(err);
  }
);

const api = {
  adminLogin: (data) => API.post('/admin/login', data),
  adminLogout: () => API.post('/admin/logout'),
  getProfile: () => API.get('/admin/profile'),
  updateProfile: (data) => API.put('/admin/profile', data),
  changePassword: (data) => API.put('/admin/change-password', data),
  getDashboard: () => API.get('/admin/dashboard'),
  getProducts: (params) => API.get('/products/admin/all', { params }),
  createProduct: (data) => API.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateProduct: (id, data) => API.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteProduct: (id) => API.delete(`/products/${id}`),
  toggleProductStatus: (id) => API.patch(`/products/${id}/toggle-status`),
  toggleProductFeatured: (id) => API.patch(`/products/${id}/toggle-featured`),
  getCategories: () => API.get('/categories/admin/all'),
  createCategory: (data) => API.post('/categories', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateCategory: (id, data) => API.put(`/categories/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteCategory: (id) => API.delete(`/categories/${id}`),
  getOrders: (params) => API.get('/orders/admin/all', { params }),
  updateOrderStatus: (id, data) => API.patch(`/orders/${id}/status`, data),
  getUsers: (params) => API.get('/admin/users', { params }),
  toggleUserStatus: (id) => API.patch(`/admin/users/${id}/toggle-status`),
};

// ═══════════════════════════════════════════════════════════════════
//  UTILS
// ═══════════════════════════════════════════════════════════════════

const fmt = {
  // ✅ Updated to Nigerian Naira (₦)
  currency: (n) => 
    new Intl.NumberFormat('en-NG', { 
      style: 'currency', 
      currency: 'NGN',
      minimumFractionDigits: 2 
    }).format(n || 0),

  number: (n) => { 
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M'; 
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K'; 
    return n?.toString() || '0'; 
  },
  date: (d) => d ? format(new Date(d), 'MMM dd, yyyy') : 'N/A',
  dateTime: (d) => d ? format(new Date(d), 'MMM dd, yyyy HH:mm') : 'N/A',
  timeAgo: (d) => d ? formatDistanceToNow(new Date(d), { addSuffix: true }) : 'N/A',
  truncate: (t, n = 40) => t?.length > n ? t.substring(0, n) + '...' : t || '',
  initials: (n) => n ? n.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '?',
};

const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', color: '#f59e0b' },
  { value: 'confirmed', label: 'Confirmed', color: '#3b82f6' },
  { value: 'processing', label: 'Processing', color: '#8b5cf6' },
  { value: 'shipped', label: 'Shipped', color: '#6366f1' },
  { value: 'delivered', label: 'Delivered', color: '#10b981' },
  { value: 'cancelled', label: 'Cancelled', color: '#ef4444' },
  { value: 'returned', label: 'Returned', color: '#f97316' },
];

const PAYMENT_STATUSES = [
  { value: 'pending', label: 'Pending', color: '#f59e0b' },
  { value: 'paid', label: 'Paid', color: '#10b981' },
  { value: 'failed', label: 'Failed', color: '#ef4444' },
  { value: 'refunded', label: 'Refunded', color: '#3b82f6' },
];

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#f97316'];

const getStatusColor = (list, val) => list.find(s => s.value === val)?.color || '#94a3b8';

// ═══════════════════════════════════════════════════════════════════
//  CONTEXTS
// ═══════════════════════════════════════════════════════════════════

const AuthContext = createContext();
const ToastContext = createContext();
const ThemeContext = createContext();

const useAuth = () => useContext(AuthContext);
const useToast = () => useContext(ToastContext);
const useTheme = () => useContext(ThemeContext);

function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) { setLoading(false); return; }
    api.getProfile()
      .then(({ data }) => setAdmin(data.data.admin))
      .catch(() => { localStorage.removeItem('adminToken'); localStorage.removeItem('adminData'); })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.adminLogin({ email, password });
    localStorage.setItem('adminToken', data.data.accessToken);
    localStorage.setItem('adminData', JSON.stringify(data.data.admin));
    setAdmin(data.data.admin);
    return data;
  };

  const logout = () => {
    api.adminLogout().catch(() => {});
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    setAdmin(null);
  };

  return <AuthContext.Provider value={{ admin, loading, login, logout, setAdmin }}>{children}</AuthContext.Provider>;
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{
      success: (m) => add(m, 'success'),
      error: (m) => add(m, 'error'),
      warning: (m) => add(m, 'warning'),
      info: (m) => add(m, 'info'),
    }}>
      {children}
      <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {toasts.map(t => <Toast key={t.id} {...t} onClose={() => setToasts(prev => prev.filter(x => x.id !== t.id))} />)}
      </div>
    </ToastContext.Provider>
  );
}

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('adminTheme') || 'dark');
  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); localStorage.setItem('adminTheme', theme); }, [theme]);
  const toggleTheme = () => setTheme(p => p === 'light' ? 'dark' : 'light');
  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

// ═══════════════════════════════════════════════════════════════════
//  HOOKS
// ═══════════════════════════════════════════════════════════════════

function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => { const t = setTimeout(() => setDebounced(value), delay); return () => clearTimeout(t); }, [value, delay]);
  return debounced;
}

// ═══════════════════════════════════════════════════════════════════
//  UI COMPONENTS
// ═══════════════════════════════════════════════════════════════════

function Toast({ message, type, onClose }) {
  const icons = { success: <IoCheckmarkCircle />, error: <IoAlertCircle />, warning: <IoWarning />, info: <IoInformationCircle /> };
  const colors = { success: '#10b981', error: '#ef4444', warning: '#f59e0b', info: '#3b82f6' };
  return (
    <div style={{ ...S.toast, borderLeftColor: colors[type] }} className="animate-slideRight">
      <span style={{ color: colors[type], fontSize: 20, flexShrink: 0 }}>{icons[type]}</span>
      <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{message}</span>
      <button onClick={onClose} style={S.toastClose}><IoClose /></button>
    </div>
  );
}

function Loader({ full }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: full ? 0 : 60, ...(full && { position: 'fixed', inset: 0, background: 'var(--bg-primary)', zIndex: 9999 }) }}>
      <div style={S.spinner} />
    </div>
  );
}

function Modal({ open, onClose, title, large, children }) {
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  if (!open) return null;
  return (
    <div style={S.modalOverlay} onClick={onClose}>
      <div style={{ ...S.modal, maxWidth: large ? 760 : 560 }} onClick={e => e.stopPropagation()} className="animate-scaleIn">
        <div style={S.modalHeader}>
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={S.modalCloseBtn}><IoClose /></button>
        </div>
        <div style={{ padding: 24, overflowY: 'auto', maxHeight: 'calc(90vh - 70px)' }}>{children}</div>
      </div>
    </div>
  );
}

function ConfirmDialog({ open, onClose, onConfirm, title, message, loading }) {
  if (!open) return null;
  return (
    <div style={S.modalOverlay} onClick={onClose}>
      <div style={{ ...S.modal, maxWidth: 420 }} onClick={e => e.stopPropagation()} className="animate-scaleIn">
        <div style={{ textAlign: 'center', padding: '36px 24px' }}>
          <IoTrash style={{ fontSize: 48, color: 'var(--danger)', marginBottom: 16 }} />
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{message}</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 24 }}>
            <button style={S.btnOutline} onClick={onClose} disabled={loading}>Cancel</button>
            <button style={S.btnDanger} onClick={onConfirm} disabled={loading}>{loading ? 'Deleting...' : 'Delete'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Badge({ text, color }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: color + '18', color }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: color }} />
      {text}
    </span>
  );
}

function SearchBar({ value, onChange, placeholder }) {
  return (
    <div style={{ position: 'relative', maxWidth: 340, width: '100%' }}>
      <IoSearch style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', fontSize: 18 }} />
      <input style={S.searchInput} placeholder={placeholder || 'Search...'} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

function Pagination({ current, total, totalItems, onChange }) {
  if (total <= 1) return null;
  const pages = [];
  let start = Math.max(1, current - 2);
  let end = Math.min(total, start + 4);
  if (end - start < 4) start = Math.max(1, end - 4);
  for (let i = start; i <= end; i++) pages.push(i);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0', flexWrap: 'wrap', gap: 12 }}>
      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Page {current} of {total} ({totalItems} items)</span>
      <div style={{ display: 'flex', gap: 4 }}>
        <button style={{ ...S.pageBtn, opacity: current === 1 ? 0.4 : 1 }} onClick={() => onChange(current - 1)} disabled={current === 1}><IoChevronBack /></button>
        {pages.map(p => (
          <button key={p} style={{ ...S.pageBtn, ...(p === current ? S.pageBtnActive : {}) }} onClick={() => onChange(p)}>{p}</button>
        ))}
        <button style={{ ...S.pageBtn, opacity: current === total ? 0.4 : 1 }} onClick={() => onChange(current + 1)} disabled={current === total}><IoChevronForward /></button>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, desc, action }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 20px', textAlign: 'center' }}>
      <div style={{ fontSize: 56, color: 'var(--text-tertiary)', marginBottom: 16 }}>{icon}</div>
      <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{title}</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>{desc}</p>
      {action}
    </div>
  );
}

function ToggleSwitch({ active, onClick }) {
  return (
    <div onClick={onClick} style={{ width: 42, height: 24, borderRadius: 12, background: active ? 'var(--success)' : 'var(--border-color)', position: 'relative', cursor: 'pointer', transition: '0.2s' }}>
      <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#fff', position: 'absolute', top: 3, left: active ? 21 : 3, transition: '0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  FIXED SLEEK TAILWIND LOGIN PAGE
// ═══════════════════════════════════════════════════════════════════

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try { 
      await login(email.trim(), password); 
      nav('/admin', { replace: true });
    }
    catch (err) {
      console.error('Login error:', err);
      setError(
        err.response?.data?.message || 
        'Invalid admin credentials. Please verify your email and password.'
      );
    }
    finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#020617] p-4 relative overflow-hidden font-sans select-none">
      
      {/* Background Radial Ambient Glow */}
      <div className="absolute w-[450px] h-[450px] bg-indigo-500/15 rounded-full blur-[120px] pointer-events-none top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      {/* Main Glass Card */}
      <div className="relative z-10 w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80 animate-scaleIn">
        
        {/* Back to storefront link */}
        <button 
          type="button" 
          onClick={() => nav('/')} 
          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white bg-transparent border-none cursor-pointer transition-colors duration-200 mb-6"
        >
          <IoChevronBack className="transition-transform group-hover:-translate-x-0.5" size={14} /> 
          <span>Return to Store</span>
        </button>

        {/* Header & Branding */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
            <IoLockClosed size={22} />
          </div>
          <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 uppercase mb-2">
            Admin Security Portal
          </span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mb-1">
            Portal Access
          </h1>
          <p className="text-xs text-slate-400">
            Provide credentials linked to your server instance
          </p>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 text-red-400 text-xs font-medium mb-5 animate-fadeIn">
            <IoAlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Email Field */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Admin Email
            </label>
            <div className="relative w-full flex items-center">
              <IoMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-lg pointer-events-none z-10" />
              <input 
                type="email" 
                placeholder="admin@victory.com" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="w-full !h-12 !pl-11 !pr-4 bg-slate-950/80 border border-slate-700/60 rounded-xl text-white text-sm placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200"
                required 
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Secure Password
            </label>
            <div className="relative w-full flex items-center">
              <IoLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-lg pointer-events-none z-10" />
              <input 
                type={show ? 'text' : 'password'} 
                placeholder="••••••••••••" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full !h-12 !pl-11 !pr-11 bg-slate-950/80 border border-slate-700/60 rounded-xl text-white text-sm placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200"
                required 
                autoComplete="current-password"
              />
              <button 
                type="button" 
                onClick={() => setShow(!show)} 
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer bg-transparent border-none p-1 flex items-center justify-center transition-colors duration-200 z-10"
                aria-label="Toggle password visibility"
              >
                {show ? <IoEyeOff size={18} /> : <IoEye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full !h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Validating...
              </span>
            ) : (
              'Access Dashboard'
            )}
          </button>
        </form>

        {/* Footer Note */}
        <div className="text-center text-[11px] text-slate-500 tracking-wider mt-6">
          🔒 SSL Encrypted Session
        </div>

      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  SIDEBAR
// ═══════════════════════════════════════════════════════════════════

const NAV = [
  { section: 'Main', items: [{ path: '/admin', label: 'Dashboard', icon: <IoGrid /> }] }, // ✅ Absolute paths prefixed with /admin
  { section: 'Store', items: [
    { path: '/admin/products', label: 'Products', icon: <IoBag /> },
    { path: '/admin/categories', label: 'Categories', icon: <IoLayers /> },
    { path: '/admin/orders', label: 'Orders', icon: <IoCart /> },
  ]},
  { section: 'People', items: [
    { path: '/admin/users', label: 'Customers', icon: <IoPeople /> },
    { path: '/admin/settings', label: 'Settings', icon: <IoSettings /> },
  ]},
];

function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const loc = useLocation();
  return (
    <>
      {mobileOpen && <div style={S.sidebarOverlay} onClick={() => setMobileOpen(false)} />}
      <aside style={{ ...S.sidebar, width: collapsed ? 72 : 260, ...(mobileOpen ? { transform: 'translateX(0)', width: 260 } : {}) }}>
        <div style={S.sidebarBrand}>
          <div style={S.brandIcon}><IoBagHandle /></div>
          {!collapsed && <div><div style={{ fontSize: 17, fontWeight: 800, color: 'var(--primary)' }}>StoreHub</div><div style={{ fontSize: 10, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: 1 }}>Admin Panel</div></div>}
        </div>
        <nav style={{ flex: 1, padding: 12, overflowY: 'auto' }}>
          {NAV.map(sec => (
            <div key={sec.section} style={{ marginBottom: 24 }}>
              {!collapsed && <div style={S.navSectionTitle}>{sec.section}</div>}
              {sec.items.map(item => (
                <NavLink key={item.path} to={item.path} onClick={() => setMobileOpen(false)}
                  style={{ ...S.navItem, ...(loc.pathname === item.path ? S.navItemActive : {}) }}>
                  <span style={{ fontSize: 20, width: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div style={{ padding: 12, borderTop: '1px solid var(--border-color)' }}>
          <button style={S.collapseBtn} onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <IoChevronForward /> : <><IoChevronBack /> <span>Collapse</span></>}
          </button>
        </div>
      </aside>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  TOPBAR
// ═══════════════════════════════════════════════════════════════════

function Topbar({ collapsed, onMobileMenu }) {
  const { admin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [drop, setDrop] = useState(false);
  const ref = useRef();
  const nav = useNavigate();

  useEffect(() => { const h = e => { if (ref.current && !ref.current.contains(e.target)) setDrop(false); }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, []);

  return (
    <header style={{ ...S.topbar, left: window.innerWidth <= 768 ? 0 : collapsed ? 72 : 260 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button style={S.mobileMenuBtn} className="show-mobile" onClick={onMobileMenu}><IoMenu /></button>
        <h2 style={{ fontSize: 17, fontWeight: 700 }}>Welcome back, {admin?.name?.split(' ')[0]} 👋</h2>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {/* View Public Storefront Button */}
        <button 
          onClick={() => nav('/')} 
          style={{ ...S.btnOutline, padding: '6px 12px', fontSize: 12, marginRight: 8 }}
        >
          View Store
        </button>

        <button style={S.topbarBtn} onClick={toggleTheme}>{theme === 'light' ? <IoMoon /> : <IoSunny />}</button>
        <button style={S.topbarBtn}><IoNotifications /><span style={S.notifDot} /></button>
        <div ref={ref} style={{ position: 'relative' }}>
          <div style={S.adminMenu} onClick={() => setDrop(!drop)}>
            <div style={S.avatar}>{fmt.initials(admin?.name)}</div>
            <div className="hide-mobile"><div style={{ fontSize: 13, fontWeight: 600 }}>{admin?.name}</div><div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{admin?.role}</div></div>
          </div>
          {drop && (
            <div style={S.dropdown} className="animate-fadeInDown">
              <NavLink to="/admin/settings" style={S.dropdownItem} onClick={() => setDrop(false)}><IoPersonCircle /> Profile</NavLink>
              <div style={{ height: 1, background: 'var(--border-color)', margin: '4px 0' }} />
              <button style={{ ...S.dropdownItem, color: 'var(--danger)' }} onClick={logout}><IoLogOut /> Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  LAYOUT
// ═══════════════════════════════════════════════════════════════════

function DashboardLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <Topbar collapsed={collapsed} onMobileMenu={() => setMobileOpen(!mobileOpen)} />
      <main style={{ marginLeft: window.innerWidth <= 768 ? 0 : collapsed ? 72 : 260, marginTop: 64, padding: 24, minHeight: 'calc(100vh - 64px)', transition: 'margin-left 0.25s ease' }}>
        {children}
      </main>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return <Loader full />;
  if (!admin) return <Navigate to="/admin/login" replace />; // ✅ Corrected path
  return children;
}

// ═══════════════════════════════════════════════════════════════════
//  DASHBOARD PAGE
// ═══════════════════════════════════════════════════════════════════

function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api.getDashboard()
      .then(({ data }) => setData(data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  const s = data?.stats || {};

  const chartData = data?.monthlyRevenue?.map(i => ({ name: `${i._id.month}/${i._id.year}`, revenue: i.revenue, orders: i.orders })).reverse() || [];
  const orderPieData = data?.orderStats?.map(i => ({ name: i._id, value: i.count })) || [];

  return (
    <div className="animate-fadeIn">
      <div style={S.pageHeader}><div><h1 style={S.pageTitle}>Dashboard</h1><p style={S.pageSub}>Here's what's happening with your store</p></div></div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 20, marginBottom: 28 }}>
        <StatsCard title="Total Revenue" value={fmt.currency(s.totalRevenue)} icon={<IoCash />} color="#10b981" />
        <StatsCard title="Total Orders" value={fmt.number(s.totalOrders)} icon={<IoCart />} color="#6366f1" />
        <StatsCard title="Total Products" value={fmt.number(s.totalProducts)} icon={<IoBag />} color="#f59e0b" />
        <StatsCard title="Customers" value={fmt.number(s.totalUsers)} icon={<IoPeople />} color="#3b82f6" />
      </div>

      <div className="grid-2-1" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 28 }}>
        <div style={S.card}>
          <div style={S.cardHeader}><h3 style={S.cardTitle}>Revenue Overview</h3></div>
          <div style={{ padding: 20 }}>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <AreaChart data={chartData}>
                  <defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="var(--text-tertiary)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="var(--text-tertiary)" />
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: 12 }} formatter={v => [`$${v.toFixed(2)}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} fill="url(#gr)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div style={S.card}>
          <div style={S.cardHeader}><h3 style={S.cardTitle}>Order Status</h3></div>
          <div style={{ padding: 20 }}>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={orderPieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`} style={{ fontSize: 11 }}>
                  {orderPieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-1-1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={S.card}>
          <div style={S.cardHeader}><h3 style={S.cardTitle}>Recent Orders</h3></div>
          <div style={{ padding: 20 }}>
            {data?.recentOrders?.length ? data.recentOrders.slice(0, 6).map(o => (
              <div key={o._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={S.miniAvatar}>{fmt.initials((o.user?.firstName || '') + ' ' + (o.user?.lastName || ''))}</div>
                  <div><div style={{ fontSize: 13, fontWeight: 600 }}>{o.user?.firstName} {o.user?.lastName}</div><div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{o.orderNumber} · {fmt.timeAgo(o.createdAt)}</div></div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Badge text={o.orderStatus} color={getStatusColor(ORDER_STATUSES, o.orderStatus)} />
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{fmt.currency(o.totalAmount)}</span>
                </div>
              </div>
            )) : <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: 20 }}>No orders yet</p>}
          </div>
        </div>
        <div style={S.card}>
          <div style={S.cardHeader}><h3 style={S.cardTitle}>⚠️ Low Stock Alert</h3></div>
          <div style={{ padding: 20 }}>
            {data?.lowStockProducts?.length ? data.lowStockProducts.map(p => (
              <div key={p._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                <img src={p.images?.[0]?.url || ''} alt="" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover', background: 'var(--bg-tertiary)' }} />
                <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{p.name}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#ef4444', background: 'rgba(239,68,68,0.1)', padding: '2px 10px', borderRadius: 20 }}>{p.stock} left</span>
              </div>
            )) : <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: 20 }}>All products well stocked!</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon, color }) {
  return (
    <div style={S.statsCard} className="animate-fadeInUp">
      <div><div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>{title}</div><div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1 }}>{value}</div></div>
      <div style={{ ...S.statsIcon, background: color + '15', color }}>{icon}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  FIXED PRODUCTS PAGE (With Dynamic Category Dropdown Fetch)
// ═══════════════════════════════════════════════════════════════════

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({});
  const [filters, setFilters] = useState({ category: '', status: '' });
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delConfirm, setDelConfirm] = useState({ open: false, item: null });
  const toast = useToast();
  const dSearch = useDebounce(search);

  // Helper function to safely extract array regardless of backend structure
  const parseCategoryArray = (resData) => {
    if (Array.isArray(resData)) return resData;
    if (Array.isArray(resData?.data)) return resData.data;
    if (Array.isArray(resData?.categories)) return resData.categories;
    if (Array.isArray(resData?.data?.categories)) return resData.data.categories;
    return [];
  };

  // Helper function to fetch all categories
  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await api.getCategories();
      const list = parseCategoryArray(data);
      setCategories(list);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  }, []);

  // Fetch Products
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.getProducts({ page, limit: 20, search: dSearch, ...filters });
      
      const list = Array.isArray(data) ? data :
                   Array.isArray(data?.data) ? data.data :
                   Array.isArray(data?.products) ? data.products :
                   Array.isArray(data?.data?.products) ? data.data.products : [];

      setProducts(list); 
      if (data?.pagination) setPag(data.pagination);
    } catch { 
      toast.error('Failed to load products'); 
      setProducts([]);
    }
    finally { setLoading(false); }
  }, [page, dSearch, filters, toast]);

  // Load products & categories on page mount
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  // Open Add/Edit Modal and refresh categories dynamically
  const handleOpenModal = (productToEdit = null) => {
    fetchCategories(); // Refreshes categories so newly added categories appear instantly
    setEditing(productToEdit);
    setModal(true);
  };

  const handleSubmit = async (formData) => {
    try {
      setFormLoading(true);
      if (editing) { 
        await api.updateProduct(editing._id, formData); 
        toast.success('Product updated!'); 
      } else { 
        await api.createProduct(formData); 
        toast.success('Product created!'); 
      }
      setModal(false); 
      setEditing(null); 
      fetchProducts();
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Failed to save product'); 
    }
    finally { setFormLoading(false); }
  };

  const handleDelete = async () => {
    try { 
      await api.deleteProduct(delConfirm.item._id); 
      toast.success('Deleted!'); 
      setDelConfirm({ open: false, item: null }); 
      fetchProducts(); 
    }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to delete product'); }
  };

  const safeProducts = Array.isArray(products) ? products : [];
  const safeCategories = Array.isArray(categories) ? categories : [];

  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.pageTitle}>Products</h1>
          <p style={S.pageSub}>{pag.totalItems || safeProducts.length} products</p>
        </div>
        <button style={S.btnPrimary} onClick={() => handleOpenModal(null)}>
          <IoAdd /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search products..." />
        
        <select 
          style={S.filterSelect} 
          value={filters.category} 
          onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
        >
          <option value="">All Categories</option>
          {safeCategories.map(c => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        <select 
          style={S.filterSelect} 
          value={filters.status} 
          onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table / Empty State */}
      {loading ? (
        <Loader />
      ) : safeProducts.length === 0 ? (
        <EmptyState 
          icon={<IoBag />} 
          title="No products found" 
          desc="Start adding products" 
          action={
            <button style={S.btnPrimary} onClick={() => handleOpenModal(null)}>
              <IoAdd /> Add Product
            </button>
          } 
        />
      ) : (
        <>
          <div style={S.tableWrapper}>
            <table style={S.table}>
              <thead>
                <tr>
                  {['Product','Price','Stock','Category','Active','Featured','Actions'].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {safeProducts.map(p => (
                  <tr key={p._id || Math.random()} style={S.tr}>
                    <td style={S.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img 
                          src={p.images?.[0]?.url || p.images?.[0] || ''} 
                          alt="" 
                          style={{ width: 46, height: 46, borderRadius: 8, objectFit: 'cover', background: 'var(--bg-tertiary)' }} 
                          referrerPolicy="no-referrer" 
                        />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{fmt.truncate(p.name, 30)}</div>
                        </div>
                      </div>
                    </td>
                    <td style={S.td}>
                      <span style={{ fontWeight: 700 }}>{fmt.currency(p.price)}</span>
                    </td>
                    <td style={S.td}>
                      <Badge text={`${p.stock} units`} color={p.stock > 10 ? '#10b981' : p.stock > 0 ? '#f59e0b' : '#ef4444'} />
                    </td>
                    <td style={S.td}>{p.category?.name || 'Uncategorized'}</td>
                    <td style={S.td}>
                      <ToggleSwitch active={p.isActive} onClick={() => api.toggleProductStatus(p._id).then(fetchProducts).catch(() => toast.error('Failed'))} />
                    </td>
                    <td style={S.td}>
                      <button 
                        style={{ ...S.iconBtn, color: p.isFeatured ? '#f59e0b' : 'var(--text-tertiary)' }} 
                        onClick={() => api.toggleProductFeatured(p._id).then(fetchProducts).catch(() => toast.error('Failed'))}
                      >
                        {p.isFeatured ? <IoStar /> : <IoStarOutline />}
                      </button>
                    </td>
                    <td style={S.td}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button style={S.iconBtn} onClick={() => handleOpenModal(p)}>
                          <IoCreate />
                        </button>
                        <button style={{ ...S.iconBtn, color: 'var(--danger)' }} onClick={() => setDelConfirm({ open: true, item: p })}>
                          <IoTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination current={pag.currentPage} total={pag.totalPages} totalItems={pag.totalItems} onChange={setPage} />
        </>
      )}

      {/* Product Form Modal (Properly Passing Categories Array) */}
      <Modal 
        open={modal} 
        onClose={() => { setModal(false); setEditing(null); }} 
        title={editing ? 'Edit Product' : 'Add New Product'} 
        large
      >
        <ProductForm 
          product={editing} 
          categories={safeCategories} 
          onSubmit={handleSubmit} 
          loading={formLoading} 
        />
      </Modal>

      <ConfirmDialog 
        open={delConfirm.open} 
        onClose={() => setDelConfirm({ open: false, item: null })} 
        onConfirm={handleDelete} 
        title="Delete Product" 
        message={`Delete "${delConfirm.item?.name}"? This cannot be undone.`} 
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  PRODUCT FORM (Cleaned: 1 Price + Working Category Dropdown)
// ═══════════════════════════════════════════════════════════════════

function ProductForm({ product, categories, onSubmit, loading }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    brand: '',
    tags: '',
    isFeatured: false
  });
  const [images, setImages] = useState([]);
  const [existing, setExisting] = useState([]);
  const [removed, setRemoved] = useState([]);

  // Safely convert categories prop to array for the dropdown
  const safeCategories = Array.isArray(categories) ? categories : [];

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        description: product.description || '',
        price: product.price || '',
        category: product.category?._id || product.category || '',
        stock: product.stock ?? '',
        brand: product.brand || '',
        tags: Array.isArray(product.tags) ? product.tags.join(', ') : (product.tags || ''),
        isFeatured: product.isFeatured || false
      });
      setExisting(product.images || []);
    } else {
      setForm({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        brand: '',
        tags: '',
        isFeatured: false
      });
      setExisting([]);
    }
    setImages([]);
    setRemoved([]);
  }, [product]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (files) => setImages((prev) => [...prev, ...files]),
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 5,
    maxSize: 5 * 1024 * 1024
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();

    fd.append('name', form.name);
    fd.append('description', form.description);
    fd.append('price', form.price);
    fd.append('category', form.category);
    fd.append('stock', form.stock);
    if (form.brand) fd.append('brand', form.brand);
    if (form.tags) fd.append('tags', form.tags);
    fd.append('isFeatured', form.isFeatured);

    images.forEach((f) => fd.append('images', f));
    if (removed.length) fd.append('removeImages', JSON.stringify(removed));

    onSubmit(fd);
  };

  const ch = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Product Name */}
      <div style={S.formGroup}>
        <label style={S.label}>
          Name <span style={{ color: 'var(--danger)' }}>*</span>
        </label>
        <input
          style={S.input}
          name="name"
          value={form.name}
          onChange={ch}
          required
          placeholder="Product name"
        />
      </div>

      {/* Description */}
      <div style={S.formGroup}>
        <label style={S.label}>
          Description <span style={{ color: 'var(--danger)' }}>*</span>
        </label>
        <textarea
          style={{ ...S.input, minHeight: 90, resize: 'vertical' }}
          name="description"
          value={form.description}
          onChange={ch}
          required
          placeholder="Describe your product..."
        />
      </div>

      {/* Price + Stock (side by side) */}
      <div style={S.formRow}>
        <div style={S.formGroup}>
          <label style={S.label}>
            Price (₦) <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input
            style={S.input}
            type="number"
            name="price"
            value={form.price}
            onChange={ch}
            required
            min="0"
            step="0.01"
            placeholder="0.00"
          />
        </div>
        <div style={S.formGroup}>
          <label style={S.label}>
            Stock <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input
            style={S.input}
            type="number"
            name="stock"
            value={form.stock}
            onChange={ch}
            required
            min="0"
            placeholder="0"
          />
        </div>
      </div>

      {/* Category Dropdown + Brand (side by side) */}
      <div style={S.formRow}>
        <div style={S.formGroup}>
          <label style={S.label}>
            Category <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <select
            style={S.input}
            name="category"
            value={form.category}
            onChange={ch}
            required
          >
            <option value="">Select Category</option>
            {safeCategories.length === 0 ? (
              <option value="" disabled>
                No categories yet — create one first
              </option>
            ) : (
              safeCategories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))
            )}
          </select>
        </div>
        <div style={S.formGroup}>
          <label style={S.label}>Brand</label>
          <input
            style={S.input}
            name="brand"
            value={form.brand}
            onChange={ch}
            placeholder="Brand name"
          />
        </div>
      </div>

      {/* Tags */}
      <div style={S.formGroup}>
        <label style={S.label}>Tags (comma separated)</label>
        <input
          style={S.input}
          name="tags"
          value={form.tags}
          onChange={ch}
          placeholder="gold, luxury, wedding"
        />
      </div>

      {/* Images */}
      <div style={S.formGroup}>
        <label style={S.label}>Images</label>
        <div
          {...getRootProps()}
          style={{
            ...S.dropzone,
            ...(isDragActive
              ? { borderColor: 'var(--primary)', background: 'var(--primary-bg)' }
              : {})
          }}
        >
          <input {...getInputProps()} />
          <IoCloudUpload
            style={{ fontSize: 36, color: 'var(--text-tertiary)', marginBottom: 4 }}
          />
          <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Click to upload</span> or
            drag & drop
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
            PNG, JPG, WebP up to 5MB
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
            gap: 10,
            marginTop: 12
          }}
        >
          {existing.map((img) => (
            <div
              key={img.publicId || img.url}
              style={{
                position: 'relative',
                borderRadius: 8,
                overflow: 'hidden',
                aspectRatio: '1',
                border: '1px solid var(--border-color)'
              }}
            >
              <img
                src={img.url}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                onClick={() => {
                  setRemoved((r) => [...r, img.publicId]);
                  setExisting((e) => e.filter((i) => i.publicId !== img.publicId));
                }}
                style={S.imgRemoveBtn}
              >
                <IoClose />
              </button>
            </div>
          ))}
          {images.map((f, i) => (
            <div
              key={i}
              style={{
                position: 'relative',
                borderRadius: 8,
                overflow: 'hidden',
                aspectRatio: '1',
                border: '1px solid var(--border-color)'
              }}
            >
              <img
                src={URL.createObjectURL(f)}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                type="button"
                onClick={() => setImages((imgs) => imgs.filter((_, idx) => idx !== i))}
                style={S.imgRemoveBtn}
              >
                <IoClose />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Featured checkbox */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <input
          type="checkbox"
          name="isFeatured"
          checked={form.isFeatured}
          onChange={ch}
          id="feat"
          style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
        />
        <label htmlFor="feat" style={{ cursor: 'pointer', fontWeight: 500, fontSize: 14 }}>
          Featured Product
        </label>
      </div>

      {/* Submit */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="submit"
          style={{ ...S.btnPrimary, opacity: loading ? 0.7 : 1 }}
          disabled={loading}
        >
          {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  CRASH-PROOF CATEGORIES PAGE
// ═══════════════════════════════════════════════════════════════════

function CategoriesPage() {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delConfirm, setDelConfirm] = useState({ open: false, item: null });
  const toast = useToast();

  const fetch = useCallback(() => {
    api.getCategories()
      .then(({ data }) => {
        // Safe Array Extraction: Handles any backend response structure
        const list = Array.isArray(data) ? data :
                     Array.isArray(data?.data) ? data.data :
                     Array.isArray(data?.categories) ? data.categories :
                     Array.isArray(data?.data?.categories) ? data.data.categories : [];
        setCats(list);
      })
      .catch(() => {
        toast.error('Failed to load categories');
        setCats([]);
      })
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleSubmit = async (fd) => {
    try { 
      setFormLoading(true); 
      if (editing) { await api.updateCategory(editing._id, fd); toast.success('Updated!'); } 
      else { await api.createCategory(fd); toast.success('Created!'); } 
      setModal(false); setEditing(null); fetch(); 
    }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); } 
    finally { setFormLoading(false); }
  };

  const handleDelete = async () => {
    try { await api.deleteCategory(delConfirm.item._id); toast.success('Deleted!'); setDelConfirm({ open: false, item: null }); fetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const safeCats = Array.isArray(cats) ? cats : [];

  return (
    <div className="animate-fadeIn">
      <div style={S.pageHeader}>
        <div><h1 style={S.pageTitle}>Categories</h1><p style={S.pageSub}>{safeCats.length} categories</p></div>
        <button style={S.btnPrimary} onClick={() => { setEditing(null); setModal(true); }}><IoAdd /> Add Category</button>
      </div>
      {loading ? <Loader /> : safeCats.length === 0 ? <EmptyState icon={<IoLayers />} title="No categories" desc="Create your first category" /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {safeCats.map(c => (
            <div key={c._id || Math.random()} style={S.catCard} className="animate-fadeInUp">
              {c.image?.url ? (
                <img src={c.image.url} alt="" style={{ width: 52, height: 52, borderRadius: 8, objectFit: 'cover' }} referrerPolicy="no-referrer" />
              ) : (
                <div style={{ width: 52, height: 52, borderRadius: 8, background: 'var(--primary-bg)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}><IoLayers /></div>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{c.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>/{c.slug}</div>
                <Badge text={c.isActive ? 'Active' : 'Inactive'} color={c.isActive ? '#10b981' : '#ef4444'} />
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button style={S.iconBtn} onClick={() => { setEditing(c); setModal(true); }}><IoCreate /></button>
                <button style={{ ...S.iconBtn, color: 'var(--danger)' }} onClick={() => setDelConfirm({ open: true, item: c })}><IoTrash /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal open={modal} onClose={() => { setModal(false); setEditing(null); }} title={editing ? 'Edit Category' : 'New Category'}>
        <CategoryForm cat={editing} onSubmit={handleSubmit} loading={formLoading} />
      </Modal>
      <ConfirmDialog open={delConfirm.open} onClose={() => setDelConfirm({ open: false, item: null })} onConfirm={handleDelete} title="Delete Category" message={`Delete "${delConfirm.item?.name}"?`} />
    </div>
  );
}

 // ═══════════════════════════════════════════════════════════════════
//  CATEGORY FORM COMPONENT
// ═══════════════════════════════════════════════════════════════════

function CategoryForm({ cat, onSubmit, loading }) {
  const [name, setName] = useState(cat?.name || '');
  const [desc, setDesc] = useState(cat?.description || '');
  const [image, setImage] = useState(null);

  useEffect(() => {
    setName(cat?.name || '');
    setDesc(cat?.description || '');
    setImage(null);
  }, [cat]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', name);
    fd.append('description', desc);
    if (image) fd.append('image', image);
    onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={S.formGroup}>
        <label style={S.label}>Name <span style={{ color: 'var(--danger)' }}>*</span></label>
        <input 
          style={S.input} 
          value={name} 
          onChange={e => setName(e.target.value)} 
          required 
          placeholder="e.g. Rings, Necklaces, Luxury Watches" 
        />
      </div>

      <div style={S.formGroup}>
        <label style={S.label}>Description</label>
        <textarea 
          style={{ ...S.input, minHeight: 80, resize: 'vertical' }} 
          value={desc} 
          onChange={e => setDesc(e.target.value)} 
          placeholder="Optional description..." 
        />
      </div>

      <div style={S.formGroup}>
        <label style={S.label}>Category Image</label>
        <input 
          type="file" 
          accept="image/*" 
          onChange={e => setImage(e.target.files[0])} 
          style={S.input} 
        />
        {cat?.image?.url && !image && (
          <img 
            src={cat.image.url} 
            alt="Category Preview" 
            style={{ width: 60, height: 60, objectFit: 'cover', marginTop: 8, borderRadius: 6 }} 
            referrerPolicy="no-referrer"
          />
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
        <button 
          type="submit" 
          style={{ ...S.btnPrimary, opacity: loading ? 0.7 : 1 }} 
          disabled={loading}
        >
          {loading ? 'Saving...' : cat ? 'Update Category' : 'Create Category'}
        </button>
      </div>
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  ORDERS PAGE
// ═══════════════════════════════════════════════════════════════════

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({});
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const toast = useToast();
  const dSearch = useDebounce(search);

  const fetch = useCallback(async () => {
    try { setLoading(true); const { data } = await api.getOrders({ page, limit: 20, search: dSearch, status: statusFilter || undefined, paymentStatus: paymentFilter || undefined }); setOrders(data.data); setPag(data.pagination); }
    catch { toast.error('Failed to load orders'); } finally { setLoading(false); }
  }, [page, dSearch, statusFilter, paymentFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleUpdateStatus = async (id, updates) => {
    try { setUpdateLoading(true); await api.updateOrderStatus(id, updates); toast.success('Order updated!'); setSelected(null); fetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setUpdateLoading(false); }
  };

  return (
    <div className="animate-fadeIn">
      <div style={S.pageHeader}><div><h1 style={S.pageTitle}>Orders</h1><p style={S.pageSub}>{pag.totalItems || 0} orders</p></div></div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search order number..." />
        <select style={S.filterSelect} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="">All Status</option>{ORDER_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
        <select style={S.filterSelect} value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)}><option value="">All Payments</option>{PAYMENT_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
      </div>
      {loading ? <Loader /> : orders.length === 0 ? <EmptyState icon={<IoCart />} title="No orders" desc="Orders will appear when customers place them" /> : (
        <>
          <div style={S.tableWrapper}>
            <table style={S.table}>
              <thead><tr>{['Order','Customer','Date','Total','Payment','Status',''].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id} style={S.tr}>
                    <td style={{ ...S.td, fontWeight: 600, fontSize: 13 }}>{o.orderNumber}</td>
                    <td style={S.td}>{o.user?.firstName} {o.user?.lastName}</td>
                    <td style={S.td}>{fmt.date(o.createdAt)}</td>
                    <td style={{ ...S.td, fontWeight: 700 }}>{fmt.currency(o.totalAmount)}</td>
                    <td style={S.td}><Badge text={o.paymentStatus} color={getStatusColor(PAYMENT_STATUSES, o.paymentStatus)} /></td>
                    <td style={S.td}><Badge text={o.orderStatus} color={getStatusColor(ORDER_STATUSES, o.orderStatus)} /></td>
                    <td style={S.td}><button style={{ ...S.btnOutline, padding: '5px 12px', fontSize: 12 }} onClick={() => setSelected(o)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination current={pag.currentPage} total={pag.totalPages} totalItems={pag.totalItems} onChange={setPage} />
        </>
      )}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Order ${selected?.orderNumber}`} large>
        {selected && <OrderDetail order={selected} onUpdate={handleUpdateStatus} loading={updateLoading} />}
      </Modal>
    </div>
  );
}

function OrderDetail({ order, onUpdate, loading }) {
  const [status, setStatus] = useState(order.orderStatus);
  const [payment, setPayment] = useState(order.paymentStatus);

  return (
    <div className="grid-2-1" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24 }}>
      <div>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 12 }}>Items</h4>
        {order.items?.map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
            <img src={item.image || ''} alt="" style={{ width: 44, height: 44, borderRadius: 6, objectFit: 'cover', background: 'var(--bg-tertiary)' }} />
            <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{item.name}</span>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>×{item.quantity}</span>
            <span style={{ fontWeight: 700, fontSize: 14 }}>{fmt.currency(item.price * item.quantity)}</span>
          </div>
        ))}
        <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', margin: '20px 0 10px' }}>Shipping</h4>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
          <strong>{order.shippingAddress?.fullName}</strong><br />
          {order.shippingAddress?.street}, {order.shippingAddress?.city}<br />
          {order.shippingAddress?.state} {order.shippingAddress?.zipCode}, {order.shippingAddress?.country}<br />
          📞 {order.shippingAddress?.phone}
        </p>
      </div>
      <div>
        <div style={{ background: 'var(--bg-tertiary)', padding: 16, borderRadius: 8, marginBottom: 20 }}>
          {[['Subtotal', order.subtotal], ['Shipping', order.shippingCost], ['Tax', order.tax]].map(([l, v]) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 14, color: 'var(--text-secondary)' }}><span>{l}</span><span>{fmt.currency(v)}</span></div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 0', fontSize: 16, fontWeight: 800, borderTop: '2px solid var(--border-color)', marginTop: 6 }}><span>Total</span><span>{fmt.currency(order.totalAmount)}</span></div>
        </div>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 10 }}>Update Status</h4>
        <div style={S.formGroup}><label style={S.label}>Order Status</label><select style={S.input} value={status} onChange={e => setStatus(e.target.value)}>{ORDER_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
        <div style={S.formGroup}><label style={S.label}>Payment Status</label><select style={S.input} value={payment} onChange={e => setPayment(e.target.value)}>{PAYMENT_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
        <button style={{ ...S.btnPrimary, width: '100%', opacity: loading ? 0.7 : 1 }} disabled={loading} onClick={() => {
          const u = {}; if (status !== order.orderStatus) u.orderStatus = status; if (payment !== order.paymentStatus) u.paymentStatus = payment;
          if (Object.keys(u).length) onUpdate(order._id, u);
        }}>{loading ? 'Updating...' : 'Update Order'}</button>
        <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-tertiary)' }}>
          <p>Created: {fmt.dateTime(order.createdAt)}</p>
          {order.deliveredAt && <p>Delivered: {fmt.dateTime(order.deliveredAt)}</p>}
          {order.cancelledAt && <p>Cancelled: {fmt.dateTime(order.cancelledAt)}</p>}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  USERS PAGE
// ═══════════════════════════════════════════════════════════════════

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({});
  const [statusFilter, setStatusFilter] = useState('');
  const toast = useToast();
  const dSearch = useDebounce(search);

  const fetch = useCallback(async () => {
    try { setLoading(true); const { data } = await api.getUsers({ page, limit: 20, search: dSearch, status: statusFilter || undefined }); setUsers(data.data); setPag(data.pagination); }
    catch { toast.error('Failed'); } finally { setLoading(false); }
  }, [page, dSearch, statusFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  return (
    <div className="animate-fadeIn">
      <div style={S.pageHeader}><div><h1 style={S.pageTitle}>Customers</h1><p style={S.pageSub}>{pag.totalItems || 0} customers</p></div></div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search customers..." />
        <select style={S.filterSelect} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="">All</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
      </div>
      {loading ? <Loader /> : users.length === 0 ? <EmptyState icon={<IoPeople />} title="No customers" desc="Customers will appear when they register" /> : (
        <>
          <div style={S.tableWrapper}>
            <table style={S.table}>
              <thead><tr>{['Customer','Phone','Joined','Status','Active'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={S.tr}>
                    <td style={S.td}><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ ...S.avatar, width: 36, height: 36, fontSize: 12 }}>{fmt.initials(u.firstName + ' ' + u.lastName)}</div>
                      <div><div style={{ fontWeight: 600, fontSize: 13 }}>{u.firstName} {u.lastName}</div><div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{u.email}</div></div>
                    </div></td>
                    <td style={S.td}>{u.phone || 'N/A'}</td>
                    <td style={S.td}>{fmt.date(u.createdAt)}</td>
                    <td style={S.td}><Badge text={u.isActive ? 'Active' : 'Inactive'} color={u.isActive ? '#10b981' : '#ef4444'} /></td>
                    <td style={S.td}><ToggleSwitch active={u.isActive} onClick={() => api.toggleUserStatus(u._id).then(() => { toast.success('Updated'); fetch(); }).catch(() => toast.error('Failed'))} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination current={pag.currentPage} total={pag.totalPages} totalItems={pag.totalItems} onChange={setPage} />
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  SETTINGS PAGE
// ═══════════════════════════════════════════════════════════════════

function SettingsPage() {
  const { admin, setAdmin } = useAuth();
  const toast = useToast();
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState(admin?.name || '');
  const [pw, setPw] = useState({ current: '', new: '', confirm: '' });
  const [l1, setL1] = useState(false);
  const [l2, setL2] = useState(false);

  const handleProfile = async (e) => {
    e.preventDefault(); try { setL1(true); const { data } = await api.updateProfile({ name }); setAdmin(data.data.admin); toast.success('Profile updated!'); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setL1(false); }
  };

  const handlePw = async (e) => {
    e.preventDefault(); if (pw.new !== pw.confirm) return toast.error('Passwords do not match');
    try { setL2(true); await api.changePassword({ currentPassword: pw.current, newPassword: pw.new }); toast.success('Password changed!'); setPw({ current: '', new: '', confirm: '' }); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setL2(false); }
  };

  return (
    <div className="animate-fadeIn">
      <div style={S.pageHeader}><div><h1 style={S.pageTitle}>Settings</h1><p style={S.pageSub}>Manage your account</p></div></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 24 }}>
        <div style={S.settingsCard}>
          <h3 style={S.settingsTitle}>Profile</h3>
          <form onSubmit={handleProfile}>
            <div style={S.formGroup}><label style={S.label}>Name</label><input style={S.input} value={name} onChange={e => setName(e.target.value)} /></div>
            <div style={S.formGroup}><label style={S.label}>Email</label><input style={{ ...S.input, opacity: 0.6 }} value={admin?.email} disabled /></div>
            <button type="submit" style={{ ...S.btnPrimary, opacity: l1 ? 0.7 : 1 }} disabled={l1}>{l1 ? 'Saving...' : 'Update Profile'}</button>
          </form>
        </div>
        <div style={S.settingsCard}>
          <h3 style={S.settingsTitle}>Change Password</h3>
          <form onSubmit={handlePw}>
            <div style={S.formGroup}><label style={S.label}>Current Password</label><input style={S.input} type="password" value={pw.current} onChange={e => setPw(p => ({ ...p, current: e.target.value }))} required /></div>
            <div style={S.formGroup}><label style={S.label}>New Password</label><input style={S.input} type="password" value={pw.new} onChange={e => setPw(p => ({ ...p, new: e.target.value }))} required minLength={8} /></div>
            <div style={S.formGroup}><label style={S.label}>Confirm Password</label><input style={S.input} type="password" value={pw.confirm} onChange={e => setPw(p => ({ ...p, confirm: e.target.value }))} required /></div>
            <button type="submit" style={{ ...S.btnPrimary, opacity: l2 ? 0.7 : 1 }} disabled={l2}>{l2 ? 'Changing...' : 'Change Password'}</button>
          </form>
        </div>
        <div style={S.settingsCard}>
          <h3 style={S.settingsTitle}>Appearance</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div><p style={{ fontWeight: 600 }}>Dark Mode</p><p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Current: {theme === 'dark' ? 'Dark' : 'Light'}</p></div>
            <button style={S.btnOutline} onClick={toggleTheme}>{theme === 'dark' ? '☀️ Light' : '🌙 Dark'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  MAIN ADMIN COMPONENT
// ═══════════════════════════════════════════════════════════════════

export default function Admin() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="login" element={<LoginPage />} /> {/* ✅ Relative Route Path */}
            <Route path="*" element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="products" element={<ProductsPage />} />     {/* ✅ Relative Route Path */}
                    <Route path="categories" element={<CategoriesPage />} /> {/* ✅ Relative Route Path */}
                    <Route path="orders" element={<OrdersPage />} />         {/* ✅ Relative Route Path */}
                    <Route path="users" element={<UsersPage />} />           {/* ✅ Relative Route Path */}
                    <Route path="settings" element={<SettingsPage />} />     {/* ✅ Relative Route Path */}
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            } />
          </Routes>
          <style>{CSS}</style>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  INLINE STYLES
// ═══════════════════════════════════════════════════════════════════

const S = {
  sidebar: { position: 'fixed', top: 0, left: 0, height: '100vh', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', zIndex: 100, transition: 'width 0.25s ease, transform 0.25s ease', overflow: 'hidden' },
  sidebarOverlay: { display: 'block', position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 },
  sidebarBrand: { display: 'flex', alignItems: 'center', gap: 12, padding: '18px 20px', borderBottom: '1px solid var(--border-color)', minHeight: 64 },
  brandIcon: { width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 },
  navSectionTitle: { fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: 1.5, padding: '0 12px', marginBottom: 8 },
  navItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 8, color: 'var(--text-secondary)', fontSize: 14, fontWeight: 500, transition: '0.15s', marginBottom: 2, textDecoration: 'none', whiteSpace: 'nowrap' },
  navItemActive: { background: 'rgba(99,102,241,0.1)', color: '#6366f1', fontWeight: 600 },
  collapseBtn: { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 10, borderRadius: 8, background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 500, border: 'none', cursor: 'pointer' },
  topbar: { position: 'fixed', top: 0, right: 0, height: 64, background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', zIndex: 90, transition: 'left 0.25s ease' },
  topbarBtn: { width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', color: 'var(--text-secondary)', fontSize: 20, border: 'none', cursor: 'pointer', position: 'relative' },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: '50%', background: '#ef4444', border: '2px solid var(--bg-secondary)' },
  mobileMenuBtn: { display: 'none', width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'none', color: 'var(--text-primary)', fontSize: 22, border: 'none', cursor: 'pointer' },
  adminMenu: { display: 'flex', alignItems: 'center', gap: 10, padding: '6px 10px', borderRadius: 8, cursor: 'pointer', marginLeft: 8 },
  avatar: { width: 34, height: 34, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 },
  miniAvatar: { width: 34, height: 34, borderRadius: 8, background: 'rgba(99,102,241,0.1)', color: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 },
  dropdown: { position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 200, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 10, boxShadow: '0 10px 25px rgba(0,0,0,0.15)', padding: 6, zIndex: 200 },
  dropdownItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 6, fontSize: 14, color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left', textDecoration: 'none' },
  pageHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 },
  pageTitle: { fontSize: 24, fontWeight: 800 },
  pageSub: { fontSize: 14, color: 'var(--text-secondary)', marginTop: 2 },
  card: { background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border-color)', overflow: 'hidden' },
  cardHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border-light)' },
  cardTitle: { fontSize: 15, fontWeight: 700 },
  statsCard: { background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border-color)', padding: 22, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', transition: '0.2s' },
  statsIcon: { width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 },
  catCard: { background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 12, padding: 20, display: 'flex', alignItems: 'center', gap: 16, transition: '0.2s' },
  settingsCard: { background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border-color)', padding: 24 },
  settingsTitle: { fontSize: 16, fontWeight: 700, marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid var(--border-light)' },
  tableWrapper: { overflowX: 'auto', borderRadius: 12, border: '1px solid var(--border-color)', background: 'var(--bg-secondary)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5, background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)', whiteSpace: 'nowrap' },
  td: { padding: '14px 16px', fontSize: 14, borderBottom: '1px solid var(--border-light)', verticalAlign: 'middle' },
  tr: { transition: '0.15s' },
  formGroup: { marginBottom: 18 },
  formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid var(--border-color)', borderRadius: 8, background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: 14, transition: '0.15s', outline: 'none', fontFamily: 'inherit' },
  inputIcon: { position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', fontSize: 18 },
  searchInput: { width: '100%', padding: '10px 16px 10px 42px', border: '1px solid var(--border-color)', borderRadius: 10, background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: 14, outline: 'none', fontFamily: 'inherit' },
  filterSelect: { padding: '9px 36px 9px 14px', border: '1px solid var(--border-color)', borderRadius: 8, background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: 13, appearance: 'none', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', minWidth: 140, outline: 'none', fontFamily: 'inherit' },
  dropzone: { border: '2px dashed var(--border-color)', borderRadius: 10, padding: 28, textAlign: 'center', cursor: 'pointer', transition: '0.2s', background: 'var(--bg-primary)' },
  imgRemoveBtn: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: '50%', background: '#ef4444', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, border: 'none', cursor: 'pointer' },
  btnPrimary: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 20px', borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: '#fff', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: '0.15s', whiteSpace: 'nowrap', fontFamily: 'inherit' },
  btnOutline: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 20px', borderRadius: 8, background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' },
  btnDanger: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 20px', borderRadius: 8, background: '#ef4444', color: '#fff', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', fontFamily: 'inherit' },
  iconBtn: { width: 34, height: 34, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', fontSize: 16, border: 'none', cursor: 'pointer', transition: '0.15s' },
  pageBtn: { width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, fontSize: 13, fontWeight: 500, background: 'none', color: 'var(--text-secondary)', border: 'none', cursor: 'pointer' },
  pageBtnActive: { background: '#6366f1', color: '#fff' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 },
  modal: { background: 'var(--bg-secondary)', borderRadius: 14, width: '100%', maxHeight: '90vh', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' },
  modalHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid var(--border-color)' },
  modalCloseBtn: { width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', fontSize: 20, border: 'none', cursor: 'pointer' },
  loginPage: { minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)', padding: 20 },
  loginCard: { background: 'var(--bg-secondary)', borderRadius: 20, padding: '48px 40px', width: '100%', maxWidth: 420, boxShadow: '0 20px 40px rgba(0,0,0,0.3)' },
  loginLogo: { width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, margin: '0 auto 16px' },
  loginError: { background: 'rgba(239,68,68,0.1)', color: '#ef4444', padding: '10px 14px', borderRadius: 8, fontSize: 14, textAlign: 'center', marginBottom: 16 },
  toast: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderRadius: 12, background: 'var(--bg-secondary)', boxShadow: '0 10px 25px rgba(0,0,0,0.15)', borderLeft: '4px solid', minWidth: 300, maxWidth: 400 },
  toastClose: { background: 'none', border: 'none', color: 'var(--text-tertiary)', fontSize: 18, cursor: 'pointer', padding: 4, display: 'flex' },
  spinner: { width: 40, height: 40, border: '3px solid var(--border-color)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.7s linear infinite' },
};

// ═══════════════════════════════════════════════════════════════════
//  GLOBAL CSS
// ═══════════════════════════════════════════════════════════════════

const CSS = `
:root {
  --primary: #6366f1; --primary-dark: #4f46e5; --primary-bg: rgba(99,102,241,0.08);
  --success: #10b981; --warning: #f59e0b; --danger: #ef4444; --info: #3b82f6;
  --bg-primary: #f8fafc; --bg-secondary: #ffffff; --bg-tertiary: #f1f5f9; --bg-hover: #f1f5f9;
  --text-primary: #0f172a; --text-secondary: #475569; --text-tertiary: #94a3b8;
  --border-color: #e2e8f0; --border-light: #f1f5f9;
}

[data-theme="dark"] {
  --bg-primary: #0f172a; --bg-secondary: #1e293b; --bg-tertiary: #334155; --bg-hover: #334155;
  --text-primary: #f1f5f9; --text-secondary: #94a3b8; --text-tertiary: #64748b;
  --border-color: #334155; --border-light: #1e293b;
}

*, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { font-family: 'Inter', -apple-system, sans-serif; background: var(--bg-primary); color: var(--text-primary); line-height: 1.6; -webkit-font-smoothing: antialiased; }
a { text-decoration: none; color: inherit; }
button { cursor: pointer; }
input, select, textarea { font-family: inherit; }

input:focus, select:focus, textarea:focus { border-color: var(--primary) !important; box-shadow: 0 0 0 3px var(--primary-bg) !important; }

::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--text-tertiary); border-radius: 10px; }
::selection { background: var(--primary); color: white; }

table tbody tr:hover { background: var(--bg-hover); }
table tbody tr:last-child td { border-bottom: none; }

@keyframes spin { to { transform: rotate(360deg); } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeInDown { from { opacity: 0; transform: translateY(-16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes scaleIn { from { transform: scale(0.92); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes slideRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

.animate-fadeIn { animation: fadeIn 0.3s ease; }
.animate-fadeInUp { animation: fadeInUp 0.4s ease; }
.animate-fadeInDown { animation: fadeInDown 0.3s ease; }
.animate-scaleIn { animation: scaleIn 0.25s ease; }
.animate-slideRight { animation: slideRight 0.35s ease; }

@media (max-width: 768px) {
  .hide-mobile { display: none !important; }
  .show-mobile { display: flex !important; }
}

@media (max-width: 900px) {
  .grid-2-1, .grid-1-1 {
    grid-template-columns: 1fr !important;
  }
}
`;