import React from 'react';
import { ShieldCheck, PhoneCall, Mail } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout({ children }) {
  const { path, navigate } = useRouter();
  const { user } = useAuth();

  const dashboardPath =
    user?.role === 'ROLE_ADMIN'
      ? '/admin/dashboard'
      : user?.role === 'ROLE_OFFICER'
      ? '/officer/dashboard'
      : '/worker/dashboard';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="gov-strip">
        <div className="gov-strip-inner">
          <div className="gov-strip-left">
            <span className="tricolor-dot" aria-hidden="true">
              <span /><span /><span />
            </span>
            <span>Employees&apos; State Insurance Corporation Portal &bull; Digital Worker Welfare Initiative</span>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <PhoneCall size={12} /> Helpline: 1800-11-2526
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Mail size={12} /> helpdesk@inteedge.gov.in
            </span>
          </div>
        </div>
      </div>

      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand" onClick={() => navigate('/')}>
            <div className="brand-mark">
              <ShieldCheck size={24} />
            </div>
            <div className="brand-text">
              <h1>InteEdge</h1>
              <p>ESIC Insurance Management</p>
            </div>
          </div>

          <nav className="nav-links">
            <button
              className={`nav-link nav-link-hide-sm ${path === '/' ? 'active' : ''}`}
              onClick={() => navigate('/')}
            >
              Home
            </button>
            <button
              className={`nav-link nav-link-hide-sm ${path.startsWith('/policies') ? 'active' : ''}`}
              onClick={() => navigate('/policies')}
            >
              Policies
            </button>
            {user ? (
              <button className="btn btn-primary btn-sm" onClick={() => navigate(dashboardPath)}>
                Go to Dashboard
              </button>
            ) : (
              <>
                <button
                  className={`btn btn-outline btn-sm ${path === '/login' ? 'active' : ''}`}
                  onClick={() => navigate('/login')}
                >
                  Login
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/register')}
                >
                  Register
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div className="sidebar-brand-mark" style={{ width: 34, height: 34 }}>
                <ShieldCheck size={18} />
              </div>
              <strong style={{ color: 'white', fontSize: 17 }}>InteEdge ESIC Portal</strong>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.65, color: '#94a3b8', maxWidth: 400 }}>
              A unified full-stack Insurance Management System enabling ESIC insured workers,
              branch insurance officers, and administrators to manage policies, verify documents,
              and track claims transparently.
            </p>
          </div>
          <div>
            <h4>Quick Navigation</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
              <button className="btn-ghost" style={{ color: '#cbd5e1', justifyContent: 'flex-start', padding: '2px 0', border: 'none', cursor: 'pointer', background: 'none' }} onClick={() => navigate('/')}>Home</button>
              <button className="btn-ghost" style={{ color: '#cbd5e1', justifyContent: 'flex-start', padding: '2px 0', border: 'none', cursor: 'pointer', background: 'none' }} onClick={() => navigate('/policies')}>Insurance Schemes</button>
              <button className="btn-ghost" style={{ color: '#cbd5e1', justifyContent: 'flex-start', padding: '2px 0', border: 'none', cursor: 'pointer', background: 'none' }} onClick={() => navigate('/register')}>Worker Registration</button>
              <button className="btn-ghost" style={{ color: '#cbd5e1', justifyContent: 'flex-start', padding: '2px 0', border: 'none', cursor: 'pointer', background: 'none' }} onClick={() => navigate('/login')}>Portal Login</button>
            </div>
          </div>
          <div>
            <h4>Support &amp; Compliance</h4>
            <div style={{ fontSize: 13.5, color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span>Toll-Free: 1800-11-2526</span>
              <span>Email: helpdesk@inteedge.gov.in</span>
              <span>Hours: Mon–Sat, 9:00 AM – 6:00 PM IST</span>
              <span>Architecture: React + Spring Boot + MySQL</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} InteEdge – Insurance Management System for ESIC Workers.</span>
          <span>Secured with JWT &amp; Role-Based Access Control</span>
        </div>
      </footer>
    </div>
  );
}
