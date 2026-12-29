import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit3, Power, X, AlertCircle, FileText } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import { ActiveBadge } from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

const EMPTY_POLICY = {
  policyCode: '',
  title: '',
  category: 'Medical',
  description: '',
  maxCoverageAmount: '50000',
  wagePercentage: '70',
  minContributionMonths: '6',
  eligibilityCriteria: '',
  requiredDocuments: '',
  icon: 'Shield',
  active: true
};

export default function PolicyManagementPage() {
  const { showToast } = useToast();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_POLICY);
  const [saving, setSaving] = useState(false);
  const [confirmToggle, setConfirmToggle] = useState(null);

  const loadPolicies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await api.getPolicies();
      setPolicies(list || []);
    } catch (err) {
      setError(err.message || 'Failed to load policies.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_POLICY);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      policyCode: p.policyCode,
      title: p.title,
      category: p.category,
      description: p.description,
      maxCoverageAmount: String(p.maxCoverageAmount),
      wagePercentage: String(p.wagePercentage),
      minContributionMonths: String(p.minContributionMonths),
      eligibilityCriteria: p.eligibilityCriteria,
      requiredDocuments: p.requiredDocuments,
      icon: p.icon || 'Shield',
      active: p.active
    });
    setModalOpen(true);
  };

  const handleSave = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        policyCode: form.policyCode.trim().toUpperCase(),
        maxCoverageAmount: Number(form.maxCoverageAmount),
        wagePercentage: Number(form.wagePercentage),
        minContributionMonths: Number(form.minContributionMonths)
      };
      if (editing) {
        await api.updatePolicy(editing.id, payload);
        showToast('Insurance policy updated successfully!', 'success');
      } else {
        await api.createPolicy(payload);
        showToast('New insurance policy created!', 'success');
      }
      setModalOpen(false);
      await loadPolicies();
    } catch (err) {
      showToast(err.message || 'Failed to save policy.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    if (!confirmToggle) return;
    setSaving(true);
    try {
      const status = await api.togglePolicyStatus(confirmToggle.id);
      showToast(`Policy ${status ? 'activated' : 'deactivated'}.`, 'success');
      setConfirmToggle(null);
      await loadPolicies();
    } catch (err) {
      showToast(err.message || 'Status update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Insurance Policy Management</h2>
          <p>Create, edit, and control availability of statutory ESIC insurance schemes.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Create Policy
        </button>
      </div>

      {error && (
        <div className="alert alert-error mb-4">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loading-box"><div className="spinner" /><span>Loading policies...</span></div>
        ) : policies.length === 0 ? (
          <div className="empty-state">
            <FileText size={38} color="#94a3b8" />
            <h4>No Policies Created</h4>
            <p>Click &ldquo;Create Policy&rdquo; to add an ESIC scheme.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Max Coverage</th>
                  <th>Wage %</th>
                  <th>Min Contrib.</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {policies.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700, color: 'var(--blue-600)' }}>{p.policyCode}</td>
                    <td style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{p.title}</td>
                    <td><span className="badge badge-blue">{p.category}</span></td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(p.maxCoverageAmount)}</td>
                    <td>{p.wagePercentage}%</td>
                    <td>{p.minContributionMonths} mo</td>
                    <td><ActiveBadge active={p.active} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)} title="Edit">
                          <Edit3 size={14} />
                        </button>
                        <button
                          className={`btn btn-sm ${p.active ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => setConfirmToggle(p)}
                          title={p.active ? 'Deactivate' : 'Activate'}
                        >
                          <Power size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-box lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? `Edit Policy – ${editing.policyCode}` : 'Create New Insurance Policy'}</h3>
              <button className="modal-close" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Policy Code *</label>
                    <input
                      className="form-input"
                      required
                      disabled={!!editing}
                      placeholder="e.g., ESIC-EXT-08"
                      value={form.policyCode}
                      onChange={(e) => setForm({ ...form, policyCode: e.target.value.toUpperCase() })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      <option value="Medical">Medical</option>
                      <option value="Sickness">Sickness</option>
                      <option value="Maternity">Maternity</option>
                      <option value="Disablement">Disablement</option>
                      <option value="Dependants">Dependants</option>
                      <option value="Unemployment">Unemployment</option>
                      <option value="Funeral">Funeral</option>
                    </select>
                  </div>
                  <div className="form-group col-span-2">
                    <label className="form-label">Policy Title *</label>
                    <input className="form-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max Coverage (₹) *</label>
                    <input type="number" className="form-input" required value={form.maxCoverageAmount} onChange={(e) => setForm({ ...form, maxCoverageAmount: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Wage Percentage (%) *</label>
                    <input type="number" className="form-input" required max="100" min="1" value={form.wagePercentage} onChange={(e) => setForm({ ...form, wagePercentage: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min Contribution Months *</label>
                    <input type="number" className="form-input" required min="0" value={form.minContributionMonths} onChange={(e) => setForm({ ...form, minContributionMonths: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Icon</label>
                    <select className="form-select" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
                      <option value="Shield">Shield</option>
                      <option value="Stethoscope">Stethoscope</option>
                      <option value="Activity">Activity</option>
                      <option value="HeartPulse">HeartPulse</option>
                      <option value="Accessibility">Accessibility</option>
                      <option value="Users">Users</option>
                      <option value="Briefcase">Briefcase</option>
                      <option value="FileText">FileText</option>
                    </select>
                  </div>
                  <div className="form-group col-span-2">
                    <label className="form-label">Description *</label>
                    <textarea rows={3} className="form-textarea" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <div className="form-group col-span-2">
                    <label className="form-label">Eligibility Criteria *</label>
                    <textarea rows={2} className="form-textarea" required value={form.eligibilityCriteria} onChange={(e) => setForm({ ...form, eligibilityCriteria: e.target.value })} />
                  </div>
                  <div className="form-group col-span-2">
                    <label className="form-label">Required Documents (comma-separated) *</label>
                    <input className="form-input" required placeholder="Medical Certificate, Discharge Summary, ESIC Card" value={form.requiredDocuments} onChange={(e) => setForm({ ...form, requiredDocuments: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Update Policy' : 'Create Policy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmToggle}
        title={confirmToggle?.active ? 'Deactivate Policy?' : 'Activate Policy?'}
        message={`Are you sure you want to ${confirmToggle?.active ? 'deactivate' : 'activate'} "${confirmToggle?.title}"?`}
        confirmLabel={confirmToggle?.active ? 'Deactivate' : 'Activate'}
        variant={confirmToggle?.active ? 'danger' : 'success'}
        loading={saving}
        onConfirm={handleToggle}
        onCancel={() => setConfirmToggle(null)}
      />
    </div>
  );
}
