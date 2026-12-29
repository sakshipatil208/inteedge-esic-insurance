import React from 'react';
import { statusLabel } from '../utils/format';

const STATUS_COLORS = {
  PENDING: '#d97706',
  UNDER_REVIEW: '#2563eb',
  DOCS_VERIFIED: '#0d9488',
  DOCS_REQUIRED: '#ea580c',
  APPROVED: '#16a34a',
  DISBURSED: '#7c3aed',
  REJECTED: '#dc2626'
};

export function StatusDonutChart({ data = [] }) {
  const nonZero = data.filter((d) => d.count > 0);
  const total = nonZero.reduce((sum, d) => sum + d.count, 0);

  if (total === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 36, color: 'var(--slate-500)', fontSize: 13.5 }}>
        No claim data available yet.
      </div>
    );
  }

  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, flexWrap: 'wrap' }}>
      <svg width="180" height="180" viewBox="0 0 180 180" aria-label="Claims by status donut chart">
        <circle cx="90" cy="90" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="24" />
        {nonZero.map((d) => {
          const frac = d.count / total;
          const dash = frac * circumference;
          const curOffset = offset;
          offset += dash;
          return (
            <circle
              key={d.status}
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={STATUS_COLORS[d.status] || '#3b82f6'}
              strokeWidth="24"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-curOffset}
              transform="rotate(-90 90 90)"
            >
              <title>{`${statusLabel(d.status)}: ${d.count} (${d.percentage}%)`}</title>
            </circle>
          );
        })}
        <text x="90" y="85" textAnchor="middle" fontSize="26" fontWeight="800" fill="#0b2545">
          {total}
        </text>
        <text x="90" y="106" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748b">
          TOTAL CLAIMS
        </text>
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 165 }}>
        {nonZero.map((d) => (
          <div key={d.status} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, fontSize: 13 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--slate-700)', fontWeight: 500 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: STATUS_COLORS[d.status] || '#3b82f6'
                }}
              />
              {statusLabel(d.status)}
            </span>
            <strong style={{ color: 'var(--navy-900)' }}>
              {d.count} <span style={{ color: 'var(--slate-400)', fontWeight: 500 }}>({d.percentage}%)</span>
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MonthlyBarChart({ data = [] }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 36, color: 'var(--slate-500)', fontSize: 13.5 }}>
        No monthly trend records found.
      </div>
    );
  }

  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.submitted || 0, d.approved || 0, d.rejected || 0)));

  return (
    <div>
      <div style={{ display: 'flex', gap: 16, fontSize: 12.5, marginBottom: 14, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#1d4ed8' }} /> Submitted
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#16a34a' }} /> Approved / Disbursed
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#dc2626' }} /> Rejected
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 210, gap: 10, padding: '12px 6px 0', borderBottom: '1px solid var(--slate-200)' }}>
        {data.map((item) => {
          const sH = Math.max(item.submitted > 0 ? 10 : 2, ((item.submitted || 0) / maxVal) * 165);
          const aH = Math.max(item.approved > 0 ? 10 : 2, ((item.approved || 0) / maxVal) * 165);
          const rH = Math.max(item.rejected > 0 ? 10 : 2, ((item.rejected || 0) / maxVal) * 165);
          return (
            <div key={item.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 175 }}>
                <div
                  title={`${item.month} Submitted: ${item.submitted}`}
                  style={{ width: 14, height: sH, background: '#1d4ed8', borderRadius: '4px 4px 0 0', transition: 'height 0.3s' }}
                />
                <div
                  title={`${item.month} Approved: ${item.approved}`}
                  style={{ width: 14, height: aH, background: '#16a34a', borderRadius: '4px 4px 0 0', transition: 'height 0.3s' }}
                />
                <div
                  title={`${item.month} Rejected: ${item.rejected}`}
                  style={{ width: 14, height: rH, background: '#dc2626', borderRadius: '4px 4px 0 0', transition: 'height 0.3s' }}
                />
              </div>
              <span style={{ fontSize: 11.5, color: 'var(--slate-600)', fontWeight: 600, paddingBottom: 8 }}>
                {item.month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBarList({ items = [] }) {
  const maxVal = Math.max(1, ...items.map((i) => i.value || 0));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {items.map((item) => {
        const pct = Math.min(100, ((item.value || 0) / maxVal) * 100);
        return (
          <div key={item.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
              <span style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{item.label}</span>
              <span style={{ color: 'var(--slate-600)', fontWeight: 600 }}>{item.displayValue}</span>
            </div>
            <div style={{ width: '100%', height: 9, background: 'var(--slate-100)', borderRadius: 999, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: item.color || 'linear-gradient(90deg, #0b2545, #2563eb)',
                  borderRadius: 999,
                  transition: 'width 0.35s ease'
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
