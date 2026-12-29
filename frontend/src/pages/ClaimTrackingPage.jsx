import React, { useEffect, useState, useCallback } from 'react';
import {
  ArrowLeft, CheckCircle2, Clock, FileSearch, AlertTriangle,
  XCircle, Banknote, FileText, Download, UploadCloud, Send, AlertCircle, MessageSquare
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate, formatDateTime, formatFileSize, statusLabel } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';

const TIMELINE_STEPS = [
  { key: 'PENDING', label: 'Submitted', icon: Clock },
  { key: 'UNDER_REVIEW', label: 'Under Review', icon: FileSearch },
  { key: 'DOCS_VERIFIED', label: 'Docs Verified', icon: CheckCircle2 },
  { key: 'APPROVED', label: 'Approved', icon: CheckCircle2 },
  { key: 'DISBURSED', label: 'Disbursed', icon: Banknote }
];

function getStepState(stepIdx, status) {
  if (status === 'REJECTED') {
    if (stepIdx === 0) return 'completed';
    if (stepIdx === 1) return 'rejected';
    return 'pending';
  }
  if (status === 'DOCS_REQUIRED') {
    if (stepIdx === 0) return 'completed';
    if (stepIdx === 1) return 'warning';
    return 'pending';
  }
  const order = ['PENDING', 'UNDER_REVIEW', 'DOCS_VERIFIED', 'APPROVED', 'DISBURSED'];
  const currentIdx = order.indexOf(status);
  if (stepIdx < currentIdx) return 'completed';
  if (stepIdx === currentIdx) return 'active';
  return 'pending';
}

export default function ClaimTrackingPage({ claimId }) {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const [claimsPage, setClaimsPage] = useState(null);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Upload additional doc
  const [extraFile, setExtraFile] = useState(null);
  const [extraDocType, setExtraDocType] = useState('Supplementary Document');
  const [uploading, setUploading] = useState(false);

  // Worker / Officer reply remark
  const [replyText, setReplyText] = useState('');
  const [sendingRemark, setSendingRemark] = useState(false);

  // Officer / Admin action state
  const [actionStatus, setActionStatus] = useState('UNDER_REVIEW');
  const [approvedAmt, setApprovedAmt] = useState('');
  const [officerRemarks, setOfficerRemarks] = useState('');
  const [additionalDocReq, setAdditionalDocReq] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [officers, setOfficers] = useState([]);
  const [assignOfficerId, setAssignOfficerId] = useState('');

  const isStaff = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_OFFICER';

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (claimId) {
        const c = await api.getClaimById(claimId);
        setSelected(c);
        setActionStatus(c.status);
        setApprovedAmt(c.approvedAmount ?? c.claimAmount ?? '');
        setOfficerRemarks(c.officerRemarks || '');
        setAdditionalDocReq(c.additionalDocRequested || '');
        setAssignOfficerId(c.assignedOfficerId ? String(c.assignedOfficerId) : '');
        if (isStaff) {
          const offs = await api.getOfficers();
          setOfficers(offs || []);
        }
      } else {
        const res = await api.getMyClaims({ page, size: 10 });
        setClaimsPage(res);
        setSelected(null);
      }
    } catch (err) {
      setError(err.message || 'Unable to load claim information.');
    } finally {
      setLoading(false);
    }
  }, [claimId, page, isStaff]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUploadExtra = async (ev) => {
    ev.preventDefault();
    if (!extraFile) {
      showToast('Please select a file to upload.', 'warning');
      return;
    }
    setUploading(true);
    try {
      await api.uploadAdditionalDocument(selected.id, extraFile, extraDocType);
      showToast('Supplementary document uploaded successfully!', 'success');
      setExtraFile(null);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSendRemark = async (ev) => {
    ev.preventDefault();
    if (!replyText.trim()) return;
    setSendingRemark(true);
    try {
      await api.addClaimRemark(selected.id, replyText.trim());
      setReplyText('');
      showToast('Message added to claim timeline.', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to send message.', 'error');
    } finally {
      setSendingRemark(false);
    }
  };

  const handleVerifyDoc = async (docId, status) => {
    try {
      const remarks = status === 'VERIFIED' ? 'Document verified and accepted.' : 'Document unclear or incomplete. Please re-upload.';
      await api.verifyDocument(docId, status, remarks);
      showToast(`Document marked ${status}.`, 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to verify document.', 'error');
    }
  };

  const handleAssignOfficer = async () => {
    if (!assignOfficerId) return;
    try {
      await api.assignClaimOfficer(selected.id, assignOfficerId);
      showToast('Officer assigned successfully.', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Assignment failed.', 'error');
    }
  };

  const handleStatusUpdate = async (ev) => {
    ev.preventDefault();
    setUpdatingStatus(true);
    try {
      await api.updateClaimStatus(selected.id, {
        status: actionStatus,
        approvedAmount: approvedAmt ? Number(approvedAmt) : null,
        officerRemarks: officerRemarks.trim(),
        additionalDocRequested: additionalDocReq.trim()
      });
      showToast(`Claim status updated to ${statusLabel(actionStatus)}!`, 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to update claim status.', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <span>Loading claim records...</span>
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

  // Detail & Visual Progress Timeline View
  if (claimId && selected) {
    const backTo =
      user?.role === 'ROLE_ADMIN'
        ? '/admin/claims'
        : user?.role === 'ROLE_OFFICER'
        ? '/officer/claims'
        : '/worker/claims';

    return (
      <div>
        <button className="btn btn-outline btn-sm mb-4" onClick={() => navigate(backTo)}>
          <ArrowLeft size={15} /> Back to Claims
        </button>

        {/* Header Summary */}
        <div className="card mb-6">
          <div className="card-header">
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--blue-600)' }}>
                {selected.policyCode} &bull; {selected.policyCategory}
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--navy-900)', marginTop: 2 }}>
                Claim {selected.claimNumber}
              </h2>
            </div>
            <StatusBadge status={selected.status} />
          </div>

          <div className="card-body">
            {selected.status === 'DOCS_REQUIRED' && (
              <div className="alert alert-warning mb-4">
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Additional Documentation Required:</strong>{' '}
                  {selected.additionalDocRequested || selected.officerRemarks || 'Please upload the requested supporting documents below.'}
                </div>
              </div>
            )}

            {selected.status === 'REJECTED' && (
              <div className="alert alert-error mb-4">
                <XCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Claim Rejected:</strong> {selected.officerRemarks || 'No reason provided.'}
                </div>
              </div>
            )}

            {/* Visual Progress Stepper */}
            <div className="stepper">
              {TIMELINE_STEPS.map((st, idx) => {
                const state = getStepState(idx, selected.status);
                const Icon = state === 'rejected' ? XCircle : state === 'warning' ? AlertTriangle : st.icon;
                return (
                  <div key={st.key} className={`step-node ${state}`}>
                    <div className="step-circle">
                      <Icon size={18} />
                    </div>
                    <div className="step-label">
                      {state === 'rejected'
                        ? 'Rejected'
                        : state === 'warning'
                        ? 'Docs Needed'
                        : st.label}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="stats-grid mt-6" style={{ marginBottom: 0 }}>
              <div style={{ padding: 14, background: 'var(--slate-50)', borderRadius: 10 }}>
                <div className="stat-label">Claimed Amount</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--navy-900)', marginTop: 4 }}>
                  {formatCurrency(selected.claimAmount)}
                </div>
              </div>
              <div style={{ padding: 14, background: 'var(--slate-50)', borderRadius: 10 }}>
                <div className="stat-label">Approved Amount</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--green-700)', marginTop: 4 }}>
                  {selected.approvedAmount ? formatCurrency(selected.approvedAmount) : 'Pending'}
                </div>
              </div>
              <div style={{ padding: 14, background: 'var(--slate-50)', borderRadius: 10 }}>
                <div className="stat-label">Incident Date</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--navy-900)', marginTop: 6 }}>
                  {formatDate(selected.incidentDate)}
                </div>
              </div>
              <div style={{ padding: 14, background: 'var(--slate-50)', borderRadius: 10 }}>
                <div className="stat-label">Assigned Officer</div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--navy-900)', marginTop: 6 }}>
                  {selected.assignedOfficerName || 'Unassigned'}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Left Column: Details + Documents */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card">
              <div className="card-header">
                <div className="card-title"><FileText size={18} color="#1d4ed8" /> Claim &amp; Insured Person Details</div>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
                <div><strong>Policy:</strong> {selected.policyTitle} ({selected.policyCode})</div>
                <div><strong>Worker Name:</strong> {selected.workerName}</div>
                <div><strong>ESIC IP Number:</strong> {selected.esicIpNumber}</div>
                <div><strong>Aadhaar:</strong> {selected.aadhaarNumber}</div>
                <div><strong>Phone:</strong> {selected.workerPhone || '—'}</div>
                <div><strong>Bank Details:</strong> {selected.workerBankDetails}</div>
                <div><strong>Hospital / Employer:</strong> {selected.hospitalOrEmployerName}</div>
                <div>
                  <strong>Diagnosis / Reason:</strong>
                  <p style={{ marginTop: 4, color: 'var(--slate-600)', background: 'var(--slate-50)', padding: 10, borderRadius: 8 }}>
                    {selected.diagnosisOrReason}
                  </p>
                </div>
                {selected.officerRemarks && (
                  <div className="alert alert-info mt-4">
                    <MessageSquare size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div><strong>Latest Officer Remark:</strong> {selected.officerRemarks}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Documents Section */}
            <div className="card">
              <div className="card-header">
                <div className="card-title"><FileText size={18} color="#1d4ed8" /> Submitted Documents ({selected.documents?.length || 0})</div>
              </div>
              <div className="card-body">
                {(!selected.documents || selected.documents.length === 0) ? (
                  <p style={{ fontSize: 13.5, color: 'var(--slate-500)' }}>No documents attached to this claim.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
                    {selected.documents.map((doc) => (
                      <div
                        key={doc.id}
                        style={{
                          border: '1px solid var(--slate-200)',
                          borderRadius: 10,
                          padding: 12,
                          background: 'var(--slate-50)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--navy-900)' }}>{doc.documentType}</div>
                            <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                              {doc.originalFileName} &bull; {formatFileSize(doc.fileSize)}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span
                              className={`badge ${
                                doc.verificationStatus === 'VERIFIED'
                                  ? 'badge-approved'
                                  : doc.verificationStatus === 'REJECTED'
                                  ? 'badge-rejected'
                                  : 'badge-pending'
                              }`}
                            >
                              {doc.verificationStatus}
                            </span>
                            <a
                              href={doc.downloadUrl}
                              download={doc.downloadUrl?.startsWith('data:') ? doc.originalFileName : undefined}
                              target={doc.downloadUrl?.startsWith('data:') ? undefined : '_blank'}
                              rel="noreferrer"
                              className="btn btn-outline btn-sm"
                              title="Download / View document"
                            >
                              <Download size={14} />
                            </a>
                          </div>
                        </div>
                        {doc.verificationRemarks && (
                          <div style={{ fontSize: 12, color: 'var(--slate-600)', marginTop: 6 }}>
                            Note: {doc.verificationRemarks}
                          </div>
                        )}
                        {isStaff && (
                          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => handleVerifyDoc(doc.id, 'VERIFIED')}
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleVerifyDoc(doc.id, 'REJECTED')}
                            >
                              Reject Doc
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Additional Document */}
                <form onSubmit={handleUploadExtra} style={{ borderTop: '1px solid var(--slate-200)', paddingTop: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy-900)', marginBottom: 8 }}>
                    Upload Additional / Requested Document
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      className="form-input"
                      style={{ flex: 1, minWidth: 150 }}
                      placeholder="Document label (e.g., Form-16)"
                      value={extraDocType}
                      onChange={(e) => setExtraDocType(e.target.value)}
                    />
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={(e) => setExtraFile(e.target.files?.[0] || null)}
                      style={{ fontSize: 12.5 }}
                    />
                    <button type="submit" className="btn btn-blue btn-sm" disabled={uploading}>
                      <UploadCloud size={15} /> {uploading ? 'Uploading...' : 'Upload'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Right Column: Officer Controls (if staff) + History Timeline + Remarks */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {isStaff && (
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><CheckCircle2 size={18} color="#1d4ed8" /> Officer Review &amp; Status Decision</div>
                </div>
                <div className="card-body">
                  {user?.role === 'ROLE_ADMIN' && officers.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--slate-200)', flexWrap: 'wrap' }}>
                      <select
                        className="form-select"
                        style={{ flex: 1 }}
                        value={assignOfficerId}
                        onChange={(e) => setAssignOfficerId(e.target.value)}
                      >
                        <option value="">-- Assign Insurance Officer --</option>
                        {officers.map((o) => (
                          <option key={o.id} value={o.id}>{o.fullName}</option>
                        ))}
                      </select>
                      <button type="button" className="btn btn-outline btn-sm" onClick={handleAssignOfficer}>
                        Assign
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleStatusUpdate}>
                    <div className="form-grid mb-4">
                      <div className="form-group">
                        <label className="form-label">Update Status</label>
                        <select className="form-select" value={actionStatus} onChange={(e) => setActionStatus(e.target.value)}>
                          <option value="PENDING">Pending</option>
                          <option value="UNDER_REVIEW">Under Review</option>
                          <option value="DOCS_VERIFIED">Docs Verified</option>
                          <option value="DOCS_REQUIRED">Additional Docs Required</option>
                          <option value="APPROVED">Approved</option>
                          <option value="DISBURSED">Disbursed</option>
                          <option value="REJECTED">Rejected</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Approved Amount (₹)</label>
                        <input
                          type="number"
                          className="form-input"
                          value={approvedAmt}
                          onChange={(e) => setApprovedAmt(e.target.value)}
                        />
                      </div>
                    </div>

                    {actionStatus === 'DOCS_REQUIRED' && (
                      <div className="form-group mb-4">
                        <label className="form-label">Requested Document Details</label>
                        <input
                          className="form-input"
                          placeholder="e.g., Attested Form-16 with employer seal"
                          value={additionalDocReq}
                          onChange={(e) => setAdditionalDocReq(e.target.value)}
                        />
                      </div>
                    )}

                    <div className="form-group mb-4">
                      <label className="form-label">Officer Remarks (notified to worker)</label>
                      <textarea
                        rows={3}
                        className="form-textarea"
                        placeholder="Add verification findings, approval notes, or rejection reason..."
                        value={officerRemarks}
                        onChange={(e) => setOfficerRemarks(e.target.value)}
                      />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={updatingStatus}>
                      {updatingStatus ? 'Updating Claim...' : 'Save Status & Notify Worker'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            <div className="card">
              <div className="card-header">
                <div className="card-title"><Clock size={18} color="#1d4ed8" /> Audit Trail &amp; Communication</div>
              </div>
              <div className="card-body">
                <div className="timeline">
                  {(selected.statusHistories || []).map((h) => (
                    <div key={h.id} className="timeline-item">
                      <div className="timeline-dot" />
                      <div className="timeline-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 13, color: 'var(--navy-900)' }}>
                            {h.fromStatus && h.fromStatus !== h.toStatus
                              ? `${statusLabel(h.fromStatus)} → ${statusLabel(h.toStatus)}`
                              : statusLabel(h.toStatus)}
                          </strong>
                          <span style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>
                            {formatDateTime(h.createdAt)}
                          </span>
                        </div>
                        <p style={{ fontSize: 13, color: 'var(--slate-700)', marginTop: 5 }}>{h.remarks}</p>
                        <div style={{ fontSize: 11.5, color: 'var(--slate-500)', marginTop: 4 }}>
                          By: <strong>{h.changedByName}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendRemark} style={{ marginTop: 14, display: 'flex', gap: 8 }}>
                  <input
                    className="form-input"
                    placeholder={isStaff ? 'Send a remark to the worker...' : 'Reply to insurance officer...'}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <button type="submit" className="btn btn-blue btn-sm" disabled={sendingRemark || !replyText.trim()}>
                    <Send size={15} /> Send
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Worker Claims List View
  const items = claimsPage?.content || [];
  return (
    <div>
      <div className="page-header">
        <div>
          <h2>My Claims &amp; Tracking</h2>
          <p>Click any claim to inspect its live progress timeline, documents, and officer remarks.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/worker/claims/new')}>
          Submit New Claim
        </button>
      </div>

      <div className="card">
        {items.length === 0 ? (
          <div className="empty-state">
            <FileText size={38} color="#94a3b8" />
            <h4>No Claims Found</h4>
            <p>You have not submitted any insurance claims yet.</p>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Claim No.</th>
                    <th>Policy</th>
                    <th>Incident Date</th>
                    <th>Claimed</th>
                    <th>Approved</th>
                    <th>Officer</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{c.claimNumber}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.policyTitle}</div>
                        <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>{c.policyCode}</div>
                      </td>
                      <td>{formatDate(c.incidentDate)}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(c.claimAmount)}</td>
                      <td>{c.approvedAmount ? formatCurrency(c.approvedAmount) : '—'}</td>
                      <td>{c.assignedOfficerName || 'Unassigned'}</td>
                      <td><StatusBadge status={c.status} /></td>
                      <td>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => navigate(`/worker/claims/${c.id}`)}
                        >
                          Track Timeline
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <span>
                Page {(claimsPage?.number || 0) + 1} of {Math.max(1, claimsPage?.totalPages || 1)} ({claimsPage?.totalElements || 0} total)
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
