import React, { useEffect, useState, useCallback } from 'react';
import { Search, FolderKanban, Eye, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useRouter } from '../context/RouterContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';

export default function ClaimManagementPage({ assignedOnly = false }) {
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const [claimsPage, setClaimsPage] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [policyFilter, setPolicyFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadClaims = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = assignedOnly
        ? await api.getOfficerAssignedClaims({ page, size: 10 })
        : await api.getAllClaims({
            status: statusFilter,
            policyId: policyFilter,
            keyword,
            page,
            size: 10
          });
      setClaimsPage(res);
    } catch (err) {
      setError(err.message || 'Failed to load claims.');
    } finally {
      setLoading(false);
    }
  }, [assignedOnly, page, statusFilter, policyFilter, keyword]);

  useEffect(() => {
    api.getPolicies().then((list) => setPolicies(list || [])).catch(() => {});
    api.getOfficers().then((list) => setOfficers(list || [])).catch(() => {});
  }, []);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const handleSearch = (ev) => {
    ev.preventDefault();
    setPage(0);
    setKeyword(searchInput.trim());
  };

  const handleQuickAssign = async (claimId, officerId) => {
    if (!officerId) return;
    try {
      await api.assignClaimOfficer(claimId, officerId);
      showToast('Officer assigned to claim.', 'success');
      await loadClaims();
    } catch (err) {
      showToast(err.message || 'Failed to assign officer.', 'error');
    }
  };

  const claims = claimsPage?.content || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{assignedOnly ? 'My Assigned Claims' : 'Claim Management'}</h2>
          <p>
            {assignedOnly
              ? 'Verify supporting documents, update statuses, and communicate with workers.'
              : 'Search, filter, assign officers, and review all submitted ESIC insurance claims.'}
          </p>
        </div>
      </div>

      {!assignedOnly && (
        <div className="card mb-6">
          <div className="card-body">
            <form onSubmit={handleSearch} className="filter-bar">
              <div className="search-box">
                <Search size={17} />
                <input
                  className="form-input"
                  placeholder="Search claim number, worker name, or ESIC IP..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <select
                className="form-select"
                style={{ width: 190 }}
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="DOCS_VERIFIED">Docs Verified</option>
                <option value="DOCS_REQUIRED">Docs Required</option>
                <option value="APPROVED">Approved</option>
                <option value="DISBURSED">Disbursed</option>
                <option value="REJECTED">Rejected</option>
              </select>
              <select
                className="form-select"
                style={{ width: 220 }}
                value={policyFilter}
                onChange={(e) => { setPolicyFilter(e.target.value); setPage(0); }}
              >
                <option value="">All Policies</option>
                {policies.map((p) => (
                  <option key={p.id} value={p.id}>{p.policyCode} – {p.title}</option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary btn-sm">Apply</button>
              {(keyword || statusFilter || policyFilter) && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setSearchInput('');
                    setKeyword('');
                    setStatusFilter('');
                    setPolicyFilter('');
                    setPage(0);
                  }}
                >
                  Clear
                </button>
              )}
            </form>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error mb-4">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loading-box"><div className="spinner" /><span>Loading claims...</span></div>
        ) : claims.length === 0 ? (
          <div className="empty-state">
            <FolderKanban size={38} color="#94a3b8" />
            <h4>No Claims Found</h4>
            <p>No insurance claims match your current criteria.</p>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Claim No.</th>
                    <th>Worker</th>
                    <th>Policy</th>
                    <th>Incident Date</th>
                    <th>Amount</th>
                    <th>Assigned Officer</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{c.claimNumber}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.workerName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>IP: {c.esicIpNumber}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.policyTitle}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>{c.policyCode}</div>
                      </td>
                      <td>{formatDate(c.incidentDate)}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(c.claimAmount)}</td>
                      <td>
                        {!assignedOnly && officers.length > 0 ? (
                          <select
                            className="form-select"
                            style={{ width: 170, padding: '5px 8px', fontSize: 12.5 }}
                            value={c.assignedOfficerId || ''}
                            onChange={(e) => handleQuickAssign(c.id, e.target.value)}
                          >
                            <option value="">Unassigned</option>
                            {officers.map((o) => (
                              <option key={o.id} value={o.id}>{o.fullName.split(' (')[0]}</option>
                            ))}
                          </select>
                        ) : (
                          <span>{c.assignedOfficerName || 'Unassigned'}</span>
                        )}
                      </td>
                      <td><StatusBadge status={c.status} /></td>
                      <td>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => navigate(`/worker/claims/${c.id}`)}
                        >
                          <Eye size={14} /> Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <span>
                Page {(claimsPage?.number || 0) + 1} of {Math.max(1, claimsPage?.totalPages || 1)} ({claimsPage?.totalElements || 0} claims)
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-outline btn-sm" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </button>
                <button className="btn btn-outline btn-sm" disabled={claimsPage?.last} onClick={() => setPage((p) => p + 1)}>
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
