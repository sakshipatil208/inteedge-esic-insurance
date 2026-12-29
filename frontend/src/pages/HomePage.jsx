import React, { useEffect, useState } from 'react';
import {
  ShieldCheck, FileText, UploadCloud, Activity, Users,
  CheckCircle2, ArrowRight, Lock, Bell, Clock
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';
import { api, isStandaloneMode } from '../services/api';
import { formatCurrency } from '../utils/format';
import PolicyIcon from '../components/PolicyIcon';

export default function HomePage() {
  const { navigate } = useRouter();
  const { user } = useAuth();
  const [policies, setPolicies] = useState([]);
  const [apiUp, setApiUp] = useState(null);

  useEffect(() => {
    api.getPolicies()
      .then((data) => {
        setPolicies((data || []).filter((p) => p.active));
        setApiUp(true);
      })
      .catch(() => {
        setApiUp(false);
      });
  }, []);

  const features = [
    {
      icon: ShieldCheck,
      title: 'Role-Based Security',
      desc: 'Stateless JWT authentication with strict access separation for ESIC Workers, Insurance Officers, and Administrators.'
    },
    {
      icon: FileText,
      title: 'Digital Policy Repository',
      desc: 'Explore medical, sickness, maternity, disablement, unemployment, and dependants schemes with full eligibility criteria.'
    },
    {
      icon: UploadCloud,
      title: 'Online Claim & Document Upload',
      desc: 'Submit insurance claims with PDF/image supporting documents securely stored and linked directly to your claim ID.'
    },
    {
      icon: Activity,
      title: 'Real-Time Claim Tracking',
      desc: 'Monitor every stage through a visual progress timeline with officer verification notes and audit-trail history.'
    },
    {
      icon: Bell,
      title: 'Instant Notifications',
      desc: 'Receive automated alerts on claim submission, officer assignment, document requests, approvals, and disbursements.'
    },
    {
      icon: Users,
      title: 'Executive Analytics & Reports',
      desc: 'Live database-backed KPIs, monthly claim trends, scheme-wise distribution, and turnaround performance metrics.'
    }
  ];

  const steps = [
    { num: '01', title: 'Worker Registration', desc: 'Register with ESIC IP number, Aadhaar, employer details, and bank information.' },
    { num: '02', title: 'Policy Enrollment', desc: 'Browse active ESIC benefit schemes and enroll in eligible coverage plans.' },
    { num: '03', title: 'Submit Claim & Docs', desc: 'File claim online with medical certificates, prescriptions, or employer forms.' },
    { num: '04', title: 'Verify & Disburse', desc: 'Officer verifies documents, updates status, and worker receives notification.' }
  ];

  return (
    <div>
      <section className="hero">
        <div className="hero-inner">
          <div>
            <div className="hero-eyebrow">
              <ShieldCheck size={14} /> Official-Grade ESIC Digital Portal
            </div>
            <h2>
              InteEdge <span>Insurance Management</span> System for ESIC Workers
            </h2>
            <p>
              A unified, transparent, and secure platform empowering insured workers to manage
              statutory insurance benefits, submit claims with supporting documents, and track
              real-time approvals backed by Spring Boot, JWT security, and MySQL.
            </p>
            <div className="hero-actions">
              {user ? (
                <button
                  className="btn btn-blue btn-lg"
                  onClick={() =>
                    navigate(
                      user.role === 'ROLE_ADMIN'
                        ? '/admin/dashboard'
                        : user.role === 'ROLE_OFFICER'
                        ? '/officer/dashboard'
                        : '/worker/dashboard'
                    )
                  }
                >
                  Open My Dashboard <ArrowRight size={18} />
                </button>
              ) : (
                <>
                  <button className="btn btn-blue btn-lg" onClick={() => navigate('/register')}>
                    Register as ESIC Worker <ArrowRight size={18} />
                  </button>
                  <button className="btn btn-outline-light btn-lg" onClick={() => navigate('/login')}>
                    <Lock size={16} /> Portal Login
                  </button>
                </>
              )}
              <button className="btn btn-outline-light btn-lg" onClick={() => navigate('/policies')}>
                View Policies
              </button>
            </div>
          </div>

          <div className="hero-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <strong style={{ fontSize: 15, color: 'white' }}>Platform Highlights</strong>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: apiUp === true ? 'rgba(34,197,94,0.2)' : apiUp === false ? 'rgba(239,68,68,0.2)' : 'rgba(148,163,184,0.2)',
                  color: apiUp === true ? '#86efac' : apiUp === false ? '#fca5a5' : '#e2e8f0'
                }}
              >
                {apiUp === true
                  ? isStandaloneMode()
                    ? '● Live Portal Ready'
                    : '● API Connected'
                  : apiUp === false
                  ? '● API Offline'
                  : '● Loading'}
              </span>
            </div>
            <div className="hero-panel-grid">
              <div className="hero-metric">
                <strong>{apiUp ? policies.length : '—'}</strong>
                <span>Active ESIC Schemes</span>
              </div>
              <div className="hero-metric">
                <strong>3</strong>
                <span>Dedicated User Roles</span>
              </div>
              <div className="hero-metric">
                <strong>8</strong>
                <span>Normalized DB Tables</span>
              </div>
              <div className="hero-metric">
                <strong>24×7</strong>
                <span>Online Claim Tracking</span>
              </div>
            </div>
            <div style={{ marginTop: 16, fontSize: 12.5, color: '#bfdbfe', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} color="#4ade80" />
              Complete audit trail of status transitions &amp; officer remarks
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div className="tag">Core Capabilities</div>
          <h3>Built for Transparency, Speed &amp; Worker Welfare</h3>
          <p>
            Every workflow connects seamlessly to the Spring Boot REST API and MySQL database
            with validation, pagination, and secure file handling.
          </p>
        </div>

        <div className="grid-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card" style={{ padding: 24 }}>
                <div className="stat-icon icon-blue" style={{ marginBottom: 14 }}>
                  <Icon size={22} />
                </div>
                <h4 style={{ fontSize: 16.5, fontWeight: 700, color: 'var(--navy-900)', marginBottom: 8 }}>
                  {f.title}
                </h4>
                <p style={{ fontSize: 14, color: 'var(--slate-600)', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section-alt">
        <div className="section">
          <div className="section-heading">
            <div className="tag">Claim Lifecycle</div>
            <h3>How InteEdge Claim Processing Works</h3>
            <p>End-to-end digital workflow with document verification and real-time notifications.</p>
          </div>
          <div className="stats-grid">
            {steps.map((s) => (
              <div key={s.num} className="card" style={{ padding: 24 }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--blue-200)', marginBottom: 8 }}>
                  {s.num}
                </div>
                <h4 style={{ fontSize: 16, fontWeight: 700, color: 'var(--navy-900)', marginBottom: 6 }}>
                  {s.title}
                </h4>
                <p style={{ fontSize: 13.5, color: 'var(--slate-600)' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="page-header">
          <div>
            <h2>Statutory ESIC Insurance Schemes</h2>
            <p>Live active policies retrieved directly from the backend database.</p>
          </div>
          <button className="btn btn-outline" onClick={() => navigate('/policies')}>
            Browse All Policies <ArrowRight size={16} />
          </button>
        </div>

        {apiUp === false ? (
          <div className="alert alert-warning">
            <Clock size={18} />
            <div>
              <strong>Backend API is currently unreachable.</strong> Start the Spring Boot server on port 8080
              with MySQL running to load live ESIC insurance schemes.
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {policies.slice(0, 6).map((p) => (
              <div key={p.id} className="policy-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="stat-icon icon-navy">
                    <PolicyIcon name={p.icon} size={22} />
                  </div>
                  <span className="badge badge-blue">{p.category}</span>
                </div>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--blue-600)' }}>{p.policyCode}</div>
                  <h4 style={{ fontSize: 16.5, fontWeight: 700, color: 'var(--navy-900)', marginTop: 2 }}>
                    {p.title}
                  </h4>
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--slate-600)', flex: 1 }}>
                  {p.description.length > 120 ? `${p.description.slice(0, 120)}...` : p.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--slate-100)', paddingTop: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--slate-500)' }}>Max Coverage</div>
                    <strong style={{ color: 'var(--navy-900)', fontSize: 15 }}>
                      {formatCurrency(p.maxCoverageAmount)}
                    </strong>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/policies/${p.id}`)}>
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
