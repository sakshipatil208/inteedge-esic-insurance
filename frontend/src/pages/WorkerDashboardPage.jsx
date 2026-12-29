import React, { useEffect, useState, useCallback } from 'react';
import {
  FileText, Activity, CheckCircle2, Clock, FilePlus2, ArrowRight, AlertCircle, IndianRupee
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { formatCurrency, formatDate } from '../utils/format';
import StatCard from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';

export default function WorkerDashboardPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getWorkerDashboard();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load worker dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <span>Loading your ESIC dashboard...</span>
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

  const recentClaims = stats?.recentClaims || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Welcome, {user?.fullName}</h2>
          <p>ESIC IP Number: <strong>{user?.esicIpNumber}</strong> &bull; Live summary of your policies and claims</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={() => navigate('/policies')}>
            View Policies
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/worker/claims/new')}>
            <FilePlus2 size={16} /> Submit New Claim
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Policies"
          value={stats?.totalPolicies ?? 0}
          sub="Enrolled ESIC schemes"
          icon={FileText}
          variant="navy"
        />
        <StatCard
          label="Active Claims"
          value={stats?.activeClaims ?? 0}
          sub="In review or awaiting docs"
          icon={Activity}
          variant="blue"
        />
        <StatCard
          label="Approved Claims"
          value={stats?.approvedClaims ?? 0}
          sub="Approved & disbursed"
          icon={CheckCircle2}
          variant="green"
        />
        <StatCard
          label="Pending Claims"
          value={stats?.pendingClaims ?? 0}
          sub="Awaiting officer review"
          icon={Clock}
          variant="amber"
        />
      </div>

      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Total Amount Claimed</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--navy-900)', marginTop: 4 }}>
                {formatCurrency(stats?.totalClaimedAmount)}
              </div>
            </div>
            <div className="stat-icon icon-blue">
              <IndianRupee size={22} />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Total Approved / Disbursed</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--green-700)', marginTop: 4 }}>
                {formatCurrency(stats?.totalDisbursedAmount)}
              </div>
            </div>
            <div className="stat-icon icon-green">
              <CheckCircle2 size={22} />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Activity size={18} color="#1d4ed8" /> Recent Insurance Claims
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/worker/claims')}>
            Track All Claims <ArrowRight size={14} />
          </button>
        </div>

        {recentClaims.length === 0 ? (
          <div className="empty-state">
            <FilePlus2 size={38} color="#94a3b8" />
            <h4>No Claims Submitted Yet</h4>
            <p>Start by submitting an insurance claim under one of your active ESIC policies.</p>
            <button className="btn btn-primary btn-sm mt-4" onClick={() => navigate('/worker/claims/new')}>
              Submit Your First Claim
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Claim No.</th>
                  <th>Policy</th>
                  <th>Incident Date</th>
                  <th>Claimed Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentClaims.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{c.claimNumber}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.policyTitle}</div>
                      <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>{c.policyCode}</div>
                    </td>
                    <td>{formatDate(c.incidentDate)}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(c.claimAmount)}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => navigate(`/worker/claims/${c.id}`)}
                      >
                        Track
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
