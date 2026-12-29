import React, { useEffect, useState } from 'react';
import { ClipboardCheck, Clock, AlertTriangle, CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { formatCurrency, formatDate } from '../utils/format';
import StatCard from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';

export default function OfficerDashboardPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getOfficerDashboard()
      .then((data) => setStats(data))
      .catch((err) => setError(err.message || 'Failed to load officer dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <span>Loading officer verification queue...</span>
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

  const priority = stats?.priorityClaims || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Officer Workbench – {user?.fullName}</h2>
          <p>Review assigned claims, verify supporting documents, and send updates to workers.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/officer/claims')}>
          Open Assigned Queue <ArrowRight size={16} />
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Assigned Claims"
          value={stats?.assignedClaims ?? 0}
          sub="In your queue"
          icon={ClipboardCheck}
          variant="navy"
        />
        <StatCard
          label="Pending Verification"
          value={stats?.pendingVerification ?? 0}
          sub="Needs document review"
          icon={Clock}
          variant="blue"
        />
        <StatCard
          label="Docs Requested"
          value={stats?.docsRequired ?? 0}
          sub="Waiting on worker"
          icon={AlertTriangle}
          variant="amber"
        />
        <StatCard
          label="Approved by Me"
          value={stats?.approvedByMe ?? 0}
          sub="Approved & disbursed"
          icon={CheckCircle2}
          variant="green"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Priority Assigned Claims</div>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/admin/claims')}>
            Browse All Claims
          </button>
        </div>
        {priority.length === 0 ? (
          <div className="empty-state">
            <ClipboardCheck size={38} color="#94a3b8" />
            <h4>Queue Clear</h4>
            <p>No claims are currently assigned to you. Browse all claims to pick up pending submissions.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Claim No.</th>
                  <th>Worker</th>
                  <th>Policy</th>
                  <th>Incident</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {priority.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{c.claimNumber}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.workerName}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>IP: {c.esicIpNumber}</div>
                    </td>
                    <td>{c.policyTitle}</td>
                    <td>{formatDate(c.incidentDate)}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(c.claimAmount)}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => navigate(`/worker/claims/${c.id}`)}
                      >
                        Verify &amp; Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
