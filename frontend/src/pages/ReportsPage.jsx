import React, { useEffect, useState } from 'react';
import { BarChart3, Download, IndianRupee, CheckCircle2, Clock, FolderKanban, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { formatCurrency } from '../utils/format';
import StatCard from '../components/StatCard';
import { MonthlyBarChart, StatusDonutChart, HorizontalBarList } from '../components/Charts';

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getAnalytics()
      .then((data) => setReport(data))
      .catch((err) => setError(err.message || 'Failed to load analytics report.'))
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    if (!report) return;
    const rows = [
      ['Section', 'Label', 'Count', 'Amount (INR)', 'Extra'],
      ...(report.statusBreakdown || []).map((s) => ['Status', s.status, s.count, '', `${s.percentage}%`]),
      ...(report.policyDistribution || []).map((p) => ['Policy', p.policyTitle, p.claimCount, p.totalAmount, p.category]),
      ...(report.monthlyTrends || []).map((m) => ['Monthly', m.month, m.submitted, m.disbursedAmount, `Approved:${m.approved} Rejected:${m.rejected}`])
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inteedge-esic-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <span>Computing analytics from database records...</span>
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

  const policyBars = (report?.policyDistribution || []).map((p) => ({
    label: p.policyTitle,
    value: p.claimCount,
    displayValue: `${p.claimCount} claims • ${formatCurrency(p.totalAmount)}`
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Reports &amp; Analytics</h2>
          <p>Real-time statistical breakdown calculated directly from live MySQL records.</p>
        </div>
        <button className="btn btn-primary" onClick={exportCsv}>
          <Download size={16} /> Export CSV Report
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Claims"
          value={report?.totalClaims ?? 0}
          sub="All-time submitted claims"
          icon={FolderKanban}
          variant="navy"
        />
        <StatCard
          label="Total Claim Value"
          value={formatCurrency(report?.totalClaimAmount)}
          sub="Cumulative requested"
          icon={IndianRupee}
          variant="blue"
        />
        <StatCard
          label="Total Disbursed"
          value={formatCurrency(report?.totalDisbursedAmount)}
          sub="Approved & released"
          icon={CheckCircle2}
          variant="green"
        />
        <StatCard
          label="Avg Turnaround"
          value={`${report?.averageTurnaroundDays ?? 0} days`}
          sub={`Approval Rate: ${report?.claimApprovalRate ?? 0}%`}
          icon={Clock}
          variant="amber"
        />
      </div>

      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header">
            <div className="card-title"><BarChart3 size={18} color="#1d4ed8" /> 6-Month Claims Trend</div>
          </div>
          <div className="card-body">
            <MonthlyBarChart data={report?.monthlyTrends || []} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title"><FolderKanban size={18} color="#1d4ed8" /> Claim Status Distribution</div>
          </div>
          <div className="card-body">
            <StatusDonutChart data={report?.statusBreakdown || []} />
          </div>
        </div>
      </div>

      <div className="card mb-6">
        <div className="card-header">
          <div className="card-title">Policy-Wise Claim Distribution</div>
        </div>
        <div className="card-body">
          <HorizontalBarList items={policyBars} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Monthly Summary Table</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Submitted</th>
                <th>Approved / Disbursed</th>
                <th>Rejected</th>
                <th>Disbursed Amount</th>
              </tr>
            </thead>
            <tbody>
              {(report?.monthlyTrends || []).map((m) => (
                <tr key={m.month}>
                  <td style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{m.month}</td>
                  <td>{m.submitted}</td>
                  <td style={{ color: 'var(--green-700)', fontWeight: 600 }}>{m.approved}</td>
                  <td style={{ color: 'var(--red-700)', fontWeight: 600 }}>{m.rejected}</td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(m.disbursedAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
