import React, { useEffect, useState } from 'react';
import { UploadCloud, FileText, Trash2, Send, AlertCircle, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useRouter } from '../context/RouterContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatFileSize } from '../utils/format';

const DOC_TYPES = [
  'Medical Certificate (Form-8)',
  'Hospital Discharge Summary',
  'Prescription / Pharmacy Bill',
  'Employer Accident Report (Form-16)',
  'Notice of Pregnancy (Form-19)',
  'Diagnostic / Lab Report',
  'ESIC Pehchan Card / ID Proof',
  'Bank Passbook / Cancelled Cheque',
  'Other Supporting Document'
];

export default function ClaimSubmitPage() {
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [errors, setErrors] = useState({});

  const queryStr = window.location.hash.includes('?')
    ? window.location.hash.split('?')[1]
    : window.location.search;
  const params = new URLSearchParams(queryStr);
  const initialPolicyId = params.get('policyId') || '';

  const [form, setForm] = useState({
    policyId: initialPolicyId,
    claimAmount: '',
    incidentDate: '',
    hospitalOrEmployerName: '',
    diagnosisOrReason: ''
  });

  const [attachments, setAttachments] = useState([]);

  useEffect(() => {
    api.getPolicies()
      .then((list) => {
        const active = (list || []).filter((p) => p.active);
        setPolicies(active);
        if (!initialPolicyId && active.length > 0) {
          setForm((prev) => ({ ...prev, policyId: String(active[0].id) }));
        }
      })
      .catch((err) => setApiError(err.message || 'Unable to load policies.'))
      .finally(() => setLoading(false));
  }, [initialPolicyId]);

  const selectedPolicy = policies.find((p) => String(p.id) === String(form.policyId));

  const setField = (k, v) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: '' }));
  };

  const handleFilesSelected = (ev) => {
    const fileList = Array.from(ev.target.files || []);
    const added = fileList.map((file) => ({
      file,
      docType: DOC_TYPES[0]
    }));
    setAttachments((prev) => [...prev, ...added]);
    ev.target.value = '';
  };

  const removeAttachment = (idx) => {
    setAttachments((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateDocType = (idx, val) => {
    setAttachments((prev) => prev.map((a, i) => (i === idx ? { ...a, docType: val } : a)));
  };

  const validate = () => {
    const e = {};
    if (!form.policyId) e.policyId = 'Please select an insurance policy.';
    const amt = Number(form.claimAmount);
    if (!form.claimAmount || isNaN(amt) || amt < 100) {
      e.claimAmount = 'Claim amount must be at least ₹100.';
    } else if (selectedPolicy && amt > Number(selectedPolicy.maxCoverageAmount)) {
      e.claimAmount = `Claim amount exceeds max coverage (${formatCurrency(selectedPolicy.maxCoverageAmount)}).`;
    }
    if (!form.incidentDate) e.incidentDate = 'Incident / hospitalization date is required.';
    if (!form.hospitalOrEmployerName.trim()) e.hospitalOrEmployerName = 'Hospital or employer name is required.';
    if (!form.diagnosisOrReason.trim() || form.diagnosisOrReason.trim().length < 10) {
      e.diagnosisOrReason = 'Provide a clear reason or diagnosis (minimum 10 characters).';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setApiError('');
    if (!validate()) {
      showToast('Please review the form validation messages.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const claimData = {
        policyId: Number(form.policyId),
        claimAmount: Number(form.claimAmount),
        incidentDate: form.incidentDate,
        hospitalOrEmployerName: form.hospitalOrEmployerName.trim(),
        diagnosisOrReason: form.diagnosisOrReason.trim()
      };
      const files = attachments.map((a) => a.file);
      const docTypes = attachments.map((a) => a.docType);
      const created = await api.submitClaim(claimData, files, docTypes);
      showToast(`Claim ${created.claimNumber} submitted successfully!`, 'success');
      navigate(`/worker/claims/${created.id}`);
    } catch (err) {
      setApiError(err.message || 'Failed to submit insurance claim.');
      showToast(err.message || 'Failed to submit claim.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <span>Loading available schemes...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Submit Insurance Claim</h2>
          <p>File a new ESIC claim and attach supporting medical or employer verification documents.</p>
        </div>
      </div>

      {apiError && (
        <div className="alert alert-error mb-4">
          <AlertCircle size={18} />
          <span>{apiError}</span>
        </div>
      )}

      <div className="grid-2" style={{ gridTemplateColumns: '1.35fr 0.65fr', alignItems: 'start' }}>
        <form onSubmit={handleSubmit} className="card" noValidate>
          <div className="card-header">
            <div className="card-title"><FileText size={18} color="#1d4ed8" /> Claim Application Details</div>
          </div>
          <div className="card-body">
            <div className="form-group mb-4">
              <label className="form-label">Select Insurance Policy <span className="req">*</span></label>
              <select
                className={`form-select ${errors.policyId ? 'error' : ''}`}
                value={form.policyId}
                onChange={(e) => setField('policyId', e.target.value)}
              >
                <option value="">-- Choose ESIC Scheme --</option>
                {policies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.policyCode} – {p.title} (Max {formatCurrency(p.maxCoverageAmount)})
                  </option>
                ))}
              </select>
              {errors.policyId && <span className="form-error">{errors.policyId}</span>}
            </div>

            <div className="form-grid mb-4">
              <div className="form-group">
                <label className="form-label">Claim Amount (₹) <span className="req">*</span></label>
                <input
                  type="number"
                  min="100"
                  step="1"
                  className={`form-input ${errors.claimAmount ? 'error' : ''}`}
                  placeholder="e.g., 15000"
                  value={form.claimAmount}
                  onChange={(e) => setField('claimAmount', e.target.value)}
                />
                {errors.claimAmount && <span className="form-error">{errors.claimAmount}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Incident / Admission Date <span className="req">*</span></label>
                <input
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  className={`form-input ${errors.incidentDate ? 'error' : ''}`}
                  value={form.incidentDate}
                  onChange={(e) => setField('incidentDate', e.target.value)}
                />
                {errors.incidentDate && <span className="form-error">{errors.incidentDate}</span>}
              </div>
            </div>

            <div className="form-group mb-4">
              <label className="form-label">Hospital / Employer Name <span className="req">*</span></label>
              <input
                className={`form-input ${errors.hospitalOrEmployerName ? 'error' : ''}`}
                placeholder="e.g., ESIC Model Hospital, Chinchwad"
                value={form.hospitalOrEmployerName}
                onChange={(e) => setField('hospitalOrEmployerName', e.target.value)}
              />
              {errors.hospitalOrEmployerName && <span className="form-error">{errors.hospitalOrEmployerName}</span>}
            </div>

            <div className="form-group mb-6">
              <label className="form-label">Diagnosis / Reason for Claim <span className="req">*</span></label>
              <textarea
                rows={4}
                className={`form-textarea ${errors.diagnosisOrReason ? 'error' : ''}`}
                placeholder="Describe medical condition, workplace incident, or benefit justification..."
                value={form.diagnosisOrReason}
                onChange={(e) => setField('diagnosisOrReason', e.target.value)}
              />
              {errors.diagnosisOrReason && <span className="form-error">{errors.diagnosisOrReason}</span>}
            </div>

            <h4 style={{ fontSize: 15, color: 'var(--navy-900)', marginBottom: 10 }}>Supporting Documents</h4>
            <label className="dropzone" style={{ display: 'block', marginBottom: 14 }}>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={handleFilesSelected}
                style={{ display: 'none' }}
              />
              <UploadCloud size={30} color="#1d4ed8" style={{ marginBottom: 6 }} />
              <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: 14 }}>
                Click to upload supporting documents
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--slate-500)', marginTop: 3 }}>
                Accepted formats: PDF, JPG, PNG, DOC, DOCX (Max 25MB per file)
              </div>
            </label>

            {attachments.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                {attachments.map((att, idx) => (
                  <div
                    key={`${att.file.name}-${idx}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 9,
                      border: '1px solid var(--slate-200)',
                      background: 'var(--slate-50)',
                      flexWrap: 'wrap'
                    }}
                  >
                    <FileText size={18} color="#1d4ed8" />
                    <div style={{ flex: 1, minWidth: 160 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--navy-900)' }}>
                        {att.file.name}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>
                        {formatFileSize(att.file.size)}
                      </div>
                    </div>
                    <select
                      className="form-select"
                      style={{ width: 220, padding: '6px 10px', fontSize: 12.5 }}
                      value={att.docType}
                      onChange={(e) => updateDocType(idx, e.target.value)}
                    >
                      {DOC_TYPES.map((dt) => (
                        <option key={dt} value={dt}>{dt}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ color: '#dc2626' }}
                      onClick={() => removeAttachment(idx)}
                      aria-label="Remove file"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/worker/dashboard')}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={16} />
                {submitting ? 'Submitting Claim...' : 'Submit Claim Application'}
              </button>
            </div>
          </div>
        </form>

        <div className="card">
          <div className="card-header">
            <div className="card-title"><ShieldCheck size={18} color="#1d4ed8" /> Scheme Checklist</div>
          </div>
          <div className="card-body">
            {selectedPolicy ? (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--blue-600)' }}>
                  {selectedPolicy.policyCode}
                </div>
                <h4 style={{ fontSize: 16, fontWeight: 700, color: 'var(--navy-900)', margin: '2px 0 12px' }}>
                  {selectedPolicy.title}
                </h4>
                <div style={{ fontSize: 13.5, color: 'var(--slate-600)', marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--slate-100)' }}>
                    <span>Max Coverage</span>
                    <strong style={{ color: 'var(--navy-900)' }}>{formatCurrency(selectedPolicy.maxCoverageAmount)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--slate-100)' }}>
                    <span>Wage Rate</span>
                    <strong style={{ color: 'var(--blue-600)' }}>{selectedPolicy.wagePercentage}%</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                    <span>Min Contribution</span>
                    <strong>{selectedPolicy.minContributionMonths} Months</strong>
                  </div>
                </div>

                <h5 style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy-900)', marginBottom: 8 }}>
                  Required Documents:
                </h5>
                <ul style={{ paddingLeft: 18, fontSize: 13, color: 'var(--slate-600)', lineHeight: 1.7 }}>
                  {(selectedPolicy.requiredDocuments || '').split(',').map((d) => (
                    <li key={d.trim()}>{d.trim()}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <p style={{ fontSize: 13.5, color: 'var(--slate-500)' }}>
                Select a policy to see maximum coverage and document checklist.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
