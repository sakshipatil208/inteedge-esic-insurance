import React, { useEffect, useState } from 'react';
import {
  Users, FileText, FolderKanban, CheckCircle2, Clock, IndianRupee,
  AlertCircle, ArrowRight, BarChart3
} from 'lucide-react';
import { api } from '../services/api';
import { useRouter } from '../context/RouterContext';
import { formatCurrency, formatDate } from '../utils/format';
import StatCard from '../components/StatCard';
import { StatusBadge, ActiveBadge } from '../components/StatusBadge';
import { StatusDonutChart, MonthlyBarChart } from '../components/Charts';

export default function AdminDashboardPage() {
  const { navigate } = useRouter();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getAdminDashboard(), api.getAnalytics()])
      .then(([dash, rep]) => {
        setStats(dash);
        setAnalytics(rep);
      })
      .catch((err) => setError(err.message || 'Failed to load admin dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <span>Loading administrative overview...</span>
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Administrator Dashboard</h2>
          <p>Live operational metrics, claims analytics, and recent activity across InteEdge.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={() => navigate('/admin/workers')}>
            Manage Workers
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/admin/reports')}>
            <BarChart3 size={16} /> Full Reports
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total ESIC Workers"
          value={stats?.totalWorkers ?? 0}
          sub="Registered insured persons"
          icon={Users}
          variant="navy"
        />
        <StatCard
          label="Insurance Policies"
          value={stats?.totalPolicies ?? 0}
          sub="Statutory benefit schemes"
          icon={FileText}
          variant="blue"
        />
        <StatCard
          label="Total Claims"
          value={stats?.totalClaims ?? 0}
          sub={`${stats?.pendingClaims ?? 0} pending • ${stats?.underReviewClaims ?? 0} in review`}
          icon={FolderKanban}
          variant="amber"
        />
        <StatCard
          label="Approval Rate"
          value={`${stats?.approvalRate ?? 0}%`}
          sub={`${(stats?.approvedClaims ?? 0) + (stats?.disbursedClaims ?? 0)} approved / disbursed`}
          icon={CheckCircle2}
          variant="green"
        />
      </div>

      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Total Claimed Value</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--navy-900)', marginTop: 4 }}>
                {formatCurrency(stats?.totalClaimedAmount)}
              </div>
            </div>
            <div className="stat-icon icon-blue"><IndianRupee size={22} /></div>
          </div>
        </div>
        <div className="card">
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Total Sanctioned / Disbursed</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--green-700)', marginTop: 4 }}>
                {formatCurrency(stats?.totalDisbursedAmount)}
              </div>
            </div>
            <div className="stat-icon icon-green"><CheckCircle2 size={22} /></div>
          </div>
        </div>
      </div>

      {/* Live Charts */}
      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header">
            <div className="card-title"><BarChart3 size={18} color="#1d4ed8" /> Monthly Claim Volume</div>
          </div>
          <div className="card-body">
            <MonthlyBarChart data={analytics?.monthlyTrends || []} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title"><Clock size={18} color="#1d4ed8" /> Claims by Status</div>
          </div>
          <div className="card-body">
            <StatusDonutChart data={analytics?.statusBreakdown || []} />
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Claims</div>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/admin/claims')}>
              View All <ArrowRight size={14} />
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Claim No.</th>
                  <th>Worker</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats?.recentClaims || []).length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--slate-500)' }}>No recent claims.</td></tr>
                ) : (
                  stats.recentClaims.map((c) => (
                    <tr
                      key={c.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/worker/claims/${c.id}`)}
                    >
                      <td style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{c.claimNumber}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.workerName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>{c.policyCode}</div>
                      </td>
                      <td>{formatCurrency(c.claimAmount)}</td>
                      <td><StatusBadge status={c.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Recently Registered Workers</div>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/admin/workers')}>
              Manage <ArrowRight size={14} />
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Worker</th>
                  <th>ESIC IP</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats?.recentWorkers || []).length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--slate-500)' }}>No recent workers.</td></tr>
                ) : (
                  stats.recentWorkers.map((w) => (
                    <tr key={w.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{w.fullName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>{w.employerName}</div>
                      </td>
                      <td>{w.esicIpNumber}</td>
                      <td>{formatDate(w.createdAt)}</td>
                      <td><ActiveBadge active={w.active} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
