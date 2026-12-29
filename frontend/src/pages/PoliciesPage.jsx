import React, { useEffect, useState, useCallback } from 'react';
import {
  Search, CheckCircle2, ArrowLeft, FileText, ShieldCheck, AlertCircle, FilePlus2
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import PolicyIcon from '../components/PolicyIcon';
import { ActiveBadge } from '../components/StatusBadge';

export default function PoliciesPage({ policyId }) {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const [policies, setPolicies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [enrolling, setEnrolling] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (policyId) {
        const p = await api.getPolicyById(policyId);
        setSelected(p);
      } else {
        const list = await api.getPolicies();
        setPolicies(list || []);
        setSelected(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load insurance policies.');
    } finally {
      setLoading(false);
    }
  }, [policyId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleEnroll = async (id) => {
    if (!user) {
      showToast('Please login as an ESIC Worker to enroll.', 'info');
      navigate('/login');
      return;
    }
    setEnrolling(true);
    try {
      await api.enrollPolicy(id);
      showToast('Successfully enrolled in the insurance policy!', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Enrollment failed.', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <span>Loading insurance policies from server...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <AlertCircle size={18} />
        <span>{error}</span>
      </div>
    );
  }

  // Policy Details View
  if (policyId && selected) {
    const reqDocs = (selected.requiredDocuments || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    return (
      <div>
        <button className="btn btn-outline btn-sm mb-4" onClick={() => navigate('/policies')}>
          <ArrowLeft size={15} /> Back to All Policies
        </button>

        <div className="card mb-6">
          <div
            style={{
              background: 'linear-gradient(135deg, var(--navy-950), var(--navy-800))',
              color: 'white',
              padding: 28,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 16
            }}
          >
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <PolicyIcon name={selected.icon} size={28} />
              </div>
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#93c5fd' }}>{selected.policyCode}</span>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: 'white' }}>
                    {selected.category}
                  </span>
                  <ActiveBadge active={selected.active} />
                </div>
                <h2 style={{ fontSize: 26, fontWeight: 800 }}>{selected.title}</h2>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {user?.role === 'ROLE_WORKER' && selected.active && (
                <>
                  {selected.enrolled ? (
                    <span className="badge badge-approved" style={{ padding: '8px 14px', fontSize: 12 }}>
                      <CheckCircle2 size={15} /> Enrolled
                    </span>
                  ) : (
                    <button
                      className="btn btn-outline-light"
                      onClick={() => handleEnroll(selected.id)}
                      disabled={enrolling}
                    >
                      <ShieldCheck size={16} />
                      {enrolling ? 'Enrolling...' : 'Enroll Now'}
                    </button>
                  )}
                  <button
                    className="btn btn-blue"
                    onClick={() => navigate(`/worker/claims/new?policyId=${selected.id}`)}
                  >
                    <FilePlus2 size={16} /> Submit Claim
                  </button>
                </>
              )}
              {!user && selected.active && (
                <button className="btn btn-blue" onClick={() => navigate('/login')}>
                  Login to Enroll / Claim
                </button>
              )}
            </div>
          </div>

          <div className="card-body">
            <div className="stats-grid-3 mb-6">
              <div style={{ padding: 16, background: 'var(--blue-50)', borderRadius: 10, border: '1px solid var(--blue-100)' }}>
                <div className="stat-label">Maximum Coverage</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--navy-900)', marginTop: 4 }}>
                  {formatCurrency(selected.maxCoverageAmount)}
                </div>
              </div>
              <div style={{ padding: 16, background: 'var(--blue-50)', borderRadius: 10, border: '1px solid var(--blue-100)' }}>
                <div className="stat-label">Wage Benefit Rate</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--blue-600)', marginTop: 4 }}>
                  {selected.wagePercentage}%
                </div>
              </div>
              <div style={{ padding: 16, background: 'var(--blue-50)', borderRadius: 10, border: '1px solid var(--blue-100)' }}>
                <div className="stat-label">Min Contribution Period</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--navy-900)', marginTop: 4 }}>
                  {selected.minContributionMonths} {selected.minContributionMonths === 1 ? 'Month' : 'Months'}
                </div>
              </div>
            </div>

            <div className="grid-2">
              <div>
                <h4 style={{ fontSize: 15.5, color: 'var(--navy-900)', marginBottom: 8 }}>Scheme Description</h4>
                <p style={{ fontSize: 14.5, color: 'var(--slate-700)', lineHeight: 1.65 }}>{selected.description}</p>

                <h4 style={{ fontSize: 15.5, color: 'var(--navy-900)', marginTop: 20, marginBottom: 8 }}>Eligibility Criteria</h4>
                <div className="alert alert-info">
                  <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{selected.eligibilityCriteria}</span>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: 15.5, color: 'var(--navy-900)', marginBottom: 10 }}>Required Supporting Documents</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {reqDocs.map((doc) => (
                    <div
                      key={doc}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 14px',
                        borderRadius: 9,
                        border: '1px solid var(--slate-200)',
                        background: 'var(--slate-50)',
                        fontSize: 14
                      }}
                    >
                      <FileText size={16} color="#1d4ed8" />
                      <span>{doc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Listing View
  const categories = ['ALL', ...new Set(policies.map((p) => p.category))];
  const filtered = policies.filter((p) => {
    const matchCat = category === 'ALL' || p.category === category;
    const kw = search.trim().toLowerCase();
    const matchSearch =
      !kw ||
      p.title.toLowerCase().includes(kw) ||
      p.policyCode.toLowerCase().includes(kw) ||
      p.description.toLowerCase().includes(kw);
    return matchCat && matchSearch;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>ESIC Insurance Policies</h2>
          <p>Browse official benefit schemes, eligibility requirements, and claim documentation.</p>
        </div>
      </div>

      <div className="card mb-6">
        <div className="card-body">
          <div className="filter-bar">
            <div className="search-box">
              <Search size={17} />
              <input
                className="form-input"
                placeholder="Search by policy name, code, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              style={{ width: 200 }}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c === 'ALL' ? 'All Categories' : c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <FileText size={38} color="#94a3b8" />
          <h4>No Matching Policies</h4>
          <p>Try adjusting your search keywords or category filter.</p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((p) => (
            <div key={p.id} className="policy-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div className="stat-icon icon-navy">
                  <PolicyIcon name={p.icon} size={22} />
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <span className="badge badge-blue">{p.category}</span>
                  {p.enrolled && <span className="badge badge-approved">Enrolled</span>}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--blue-600)' }}>{p.policyCode}</div>
                <h3 style={{ fontSize: 16.5, fontWeight: 700, color: 'var(--navy-900)', marginTop: 2 }}>{p.title}</h3>
              </div>

              <p style={{ fontSize: 13.5, color: 'var(--slate-600)', flex: 1, lineHeight: 1.55 }}>
                {p.description.length > 130 ? `${p.description.slice(0, 130)}...` : p.description}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                  padding: '10px 12px',
                  background: 'var(--slate-50)',
                  borderRadius: 8,
                  fontSize: 12.5
                }}
              >
                <div>
                  <span style={{ color: 'var(--slate-500)', display: 'block' }}>Max Coverage</span>
                  <strong style={{ color: 'var(--navy-900)' }}>{formatCurrency(p.maxCoverageAmount)}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--slate-500)', display: 'block' }}>Wage Rate</span>
                  <strong style={{ color: 'var(--blue-600)' }}>{p.wagePercentage}%</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => navigate(`/policies/${p.id}`)}
                >
                  View Details
                </button>
                {user?.role === 'ROLE_WORKER' && p.active && (
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => navigate(`/worker/claims/new?policyId=${p.id}`)}
                  >
                    File Claim
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
