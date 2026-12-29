import React, { useState } from 'react';
import { Lock, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Enter a valid email address.';
    if (!password) e.password = 'Password is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const profile = await login(email.trim(), password);
      showToast(`Welcome back, ${profile.fullName}!`, 'success');
      if (profile.role === 'ROLE_ADMIN') navigate('/admin/dashboard');
      else if (profile.role === 'ROLE_OFFICER') navigate('/officer/dashboard');
      else navigate('/worker/dashboard');
    } catch (err) {
      setApiError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrors({});
    setApiError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <ShieldCheck size={24} color="#60a5fa" />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#bfdbfe' }}>
              Role-Based Authentication
            </span>
          </div>
          <h2>Sign in to InteEdge</h2>
          <p>Access your Worker, Insurance Officer, or Administrator portal.</p>
        </div>

        <div className="auth-body">
          {apiError && (
            <div className="alert alert-error mb-4">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group mb-4">
              <label className="form-label" htmlFor="login-email">
                Email Address <span className="req">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group mb-6">
              <label className="form-label" htmlFor="login-password">
                Password <span className="req">*</span>
              </label>
              <input
                id="login-password"
                type="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              <Lock size={16} />
              {submitting ? 'Authenticating...' : 'Sign In Securely'}
            </button>
          </form>

          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--slate-200)' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10 }}>
              Quick Fill Demo Credentials
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('ramesh.kumar@worker.in', 'worker123')}
              >
                Worker
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('officer.verma@esic.gov.in', 'officer123')}
              >
                Officer
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('admin@inteedge.gov.in', 'admin123')}
              >
                Admin
              </button>
            </div>
          </div>

          <p style={{ marginTop: 18, textAlign: 'center', fontSize: 13.5, color: 'var(--slate-600)' }}>
            New ESIC worker?{' '}
            <button
              type="button"
              onClick={() => navigate('/register')}
              style={{ background: 'none', border: 'none', color: 'var(--blue-600)', fontWeight: 700, cursor: 'pointer' }}
            >
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
