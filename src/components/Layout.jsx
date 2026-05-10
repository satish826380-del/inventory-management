import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  LayoutDashboard, Package, ArrowLeftRight, Truck, FileText,
  BarChart3, Users, ChevronLeft, ChevronRight, LogOut, Bell, Menu, X
} from 'lucide-react';

const navItems = [
  { label: 'MAIN', items: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  ]},
  { label: 'INVENTORY', items: [
    { to: '/products', icon: Package, label: 'Products' },
    { to: '/stock', icon: ArrowLeftRight, label: 'Stock Management' },
  ]},
  { label: 'PROCUREMENT', items: [
    { to: '/suppliers', icon: Truck, label: 'Suppliers' },
    { to: '/purchase-orders', icon: FileText, label: 'Purchase Orders' },
  ]},
  { label: 'INSIGHTS', items: [
    { to: '/reports', icon: BarChart3, label: 'Reports' },
    { to: '/users', icon: Users, label: 'User Management' },
  ]}
];

const pageTitles = {
  '/': 'Dashboard',
  '/products': 'Products',
  '/stock': 'Stock Management',
  '/suppliers': 'Suppliers',
  '/purchase-orders': 'Purchase Orders',
  '/reports': 'Reports & Analytics',
  '/users': 'User Management'
};

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, signOut } = useAuthStore();
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'Dashboard';

  const initials = profile?.full_name
    ?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      <div className={`sidebar-overlay ${mobileOpen ? 'active' : ''}`} onClick={closeMobile}></div>

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">S</div>
          <h1>SmartStock</h1>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(section => (
            <div key={section.label}>
              <div className="nav-section-title">{section.label}</div>
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={closeMobile}
                >
                  <item.icon />
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-toggle">
          <button onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </aside>

      <div className={`main-wrapper ${collapsed ? 'collapsed' : ''}`}>
        <header className="header">
          <div className="header-left">
            <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2>{pageTitle}</h2>
          </div>
          <div className="header-right">
            <button className="btn-icon btn-secondary" style={{ position: 'relative' }}>
              <Bell size={20} />
            </button>
            <div className="header-user" onClick={signOut} title="Sign out">
              <div className="header-avatar">{initials}</div>
              <div className="header-user-info">
                <div className="header-user-name">{profile?.full_name || 'User'}</div>
                <div className="header-user-role">{profile?.role?.replace('_', ' ') || 'Staff'}</div>
              </div>
              <LogOut size={16} style={{ color: 'var(--text-light)' }} />
            </div>
          </div>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
