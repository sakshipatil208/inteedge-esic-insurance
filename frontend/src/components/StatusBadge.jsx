import React from 'react';
import { statusLabel } from '../utils/format';

export function StatusBadge({ status }) {
  const key = (status || '').toLowerCase();
  return <span className={`badge badge-${key}`}>{statusLabel(status)}</span>;
}

export function ActiveBadge({ active }) {
  return (
    <span className={`badge ${active ? 'badge-active' : 'badge-inactive'}`}>
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}
