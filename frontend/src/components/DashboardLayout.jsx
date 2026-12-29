import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ShieldCheck, LayoutDashboard, User, FileText, FilePlus2,
  Activity, Users, FolderKanban, BarChart3, LogOut, Bell,
  Menu, X, Home, ClipboardCheck, CheckCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { api } from '../services/api';
import { formatDateTime, roleLabel } from '../utils/format';

export default function DashboardLayout({ title, children }) {
  const { user, logout } = useAuth();
  const { path, navigate } = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const [list, unread] = await Promise.all([
        api.getNotifications(),
        api.getUnreadCount()
      ]);
      setNotifications(list || []);
      setUnreadCount(unread?.unreadCount || 0);
    } catch {
      // Ignore transient poll errors
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 25000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleMarkRead = async (notif) => {
    try {
      if (!notif.read) {
        await api.markNotificationRead(notif.id);
        await loadNotifications();
      }
      setNotifOpen(false);
      if (notif.link) {
        navigate(notif.link);
      }
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      await loadNotifications();
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const workerNav = [
    { label: 'Dashboard', to: '/worker/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', to: '/worker/profile', icon: User },
    { label: 'Insurance Policies', to: '/policies', icon: FileText },
    { label: 'Submit New Claim', to: '/worker/claims/new', icon: FilePlus2 },
    { label: 'Track My Claims', to: '/worker/claims', icon: Activity }
  ];

  const officerNav = [
    { label: 'Officer Dashboard', to: '/officer/dashboard', icon: LayoutDashboard },
    { label: 'Assigned Claims', to: '/officer/claims', icon: ClipboardCheck },
    { label: 'All Claims', to: '/admin/claims', icon: FolderKanban },
    { label: 'ESIC Workers', to: '/admin/workers', icon: Users },
    { label: 'Policies', to: '/policies', icon: FileText },
    { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 }
  ];

  const adminNav = [
    { label: 'Admin Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Worker Management', to: '/admin/workers', icon: Users },
    { label: 'Policy Management', to: '/admin/policies', icon: FileText },
    { label: 'Claim Management', to: '/admin/claims', icon: FolderKanban },
    { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 }
  ];

  const navItems =
    user?.role === 'ROLE_ADMIN'
      ? adminNav
      : user?.role === 'ROLE_OFFICER'
      ? officerNav
      : workerNav;

  const isNavActive = (to) => {
    if (to === '/worker/claims' && path.startsWith('/worker/claims/new')) return false;
    return path === to || (to !== '/' && path.startsWith(to + '/'));
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand" onClick={() => navigate('/')}>
            <div className="sidebar-brand-mark">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="sidebar-brand-name">InteEdge</div>
              <div className="sidebar-brand-sub">ESIC Portal</div>
            </div>
          </div>
          <button
            className="mobile-menu-btn"
            style={{ color: 'white', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-role-chip">
          <div className="role-label">{roleLabel(user?.role)}</div>
          <div className="role-name" title={user?.fullName}>{user?.fullName}</div>
          {user?.esicIpNumber && (
            <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>
              IP: {user.esicIpNumber}
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                className={`sidebar-item ${isNavActive(item.to) ? 'active' : ''}`}
                onClick={() => {
                  navigate(item.to);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            className="sidebar-item"
            onClick={() => {
              navigate('/');
              setSidebarOpen(false);
            }}
            style={{ marginTop: 12, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14 }}
          >
            <Home size={18} />
            <span>Public Portal Home</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-item" onClick={handleLogout} style={{ color: '#fca5a5' }}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="topbar-title">{title}</h1>
          </div>

          <div className="topbar-right">
            <div className="notif-wrapper" ref={notifRef}>
              <button
                className="notif-btn"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  if (!notifOpen) loadNotifications();
                }}
                aria-label="Notifications"
              >
                <Bell size={19} />
                {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="notif-dropdown">
                  <div className="notif-header">
                    <strong style={{ fontSize: 13.5 }}>Notifications ({unreadCount} unread)</strong>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        style={{
                          background: 'rgba(255,255,255,0.14)',
                          border: 'none',
                          color: 'white',
                          padding: '4px 8px',
                          borderRadius: 6,
                          fontSize: 11.5,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        <CheckCheck size={13} /> Mark all
                      </button>
                    )}
                  </div>
                  <div className="notif-list">
                    {notifications.length === 0 ? (
                      <div style={{ padding: 28, textAlign: 'center', color: 'var(--slate-500)', fontSize: 13 }}>
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`notif-item ${!n.read ? 'unread' : ''}`}
                          onClick={() => handleMarkRead(n)}
                        >
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy-900)' }}>
                            {n.title}
                          </div>
                          <div style={{ fontSize: 12.5, color: 'var(--slate-600)', marginTop: 3 }}>
                            {n.message}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--slate-400)', marginTop: 5 }}>
                            {formatDateTime(n.createdAt)}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '6px 12px',
                borderRadius: 10,
                background: 'var(--blue-50)',
                border: '1px solid var(--blue-100)'
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: 'var(--navy-900)',
                  color: 'white',
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {(user?.fullName || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="nav-link-hide-sm" style={{ lineHeight: 1.15 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--navy-900)' }}>
                  {user?.fullName?.split(' ').slice(0, 2).join(' ')}
                </div>
                <div style={{ fontSize: 11, color: 'var(--slate-500)' }}>
                  {roleLabel(user?.role)}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
