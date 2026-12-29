import React, { useEffect, useState, useCallback } from 'react';
import {
  Search, UserPlus, Edit3, Power, X, AlertCircle, Users
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import { ActiveBadge } from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

const EMPTY_CREATE = {
  fullName: '', email: '', password: '', phone: '',
  esicIpNumber: '', aadhaarNumber: '', dateOfBirth: '1990-01-01', gender: 'Male',
  employerName: '', establishmentCode: '', monthlyWage: '18500',
  address: '', state: '', district: '', pincode: '',
  bankName: '', bankAccountNo: '', bankIfsc: '', branchName: ''
};

export default function WorkerManagementPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [workersPage, setWorkersPage] = useState(null);
  const [page, setPage] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE);
  const [editWorker, setEditWorker] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmToggle, setConfirmToggle] = useState(null);

  const loadWorkers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getWorkers({ keyword, page, size: 10 });
      setWorkersPage(res);
    } catch (err) {
      setError(err.message || 'Failed to load workers.');
    } finally {
      setLoading(false);
    }
  }, [keyword, page]);

  useEffect(() => {
    loadWorkers();
  }, [loadWorkers]);

  const handleSearch = (ev) => {
    ev.preventDefault();
    setPage(0);
    setKeyword(searchInput.trim());
  };

  const openEdit = async (w) => {
    try {
      const full = await api.getWorkerById(w.id);
      setEditWorker(full);
      setEditForm({
        fullName: full.fullName || '',
        phone: full.phone || '',
        employerName: full.employerName || '',
        monthlyWage: full.monthlyWage ?? '',
        address: full.address || '',
        state: full.state || '',
        district: full.district || '',
        pincode: full.pincode || '',
        bankName: full.bankName || '',
        bankAccountNo: full.bankAccountNo || '',
        bankIfsc: full.bankIfsc || '',
        branchName: full.branchName || ''
      });
    } catch (err) {
      showToast(err.message || 'Could not load worker details.', 'error');
    }
  };

  const handleSaveEdit = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      await api.updateWorker(editWorker.workerId, {
        ...editForm,
        monthlyWage: editForm.monthlyWage ? Number(editForm.monthlyWage) : null
      });
      showToast('Worker record updated successfully.', 'success');
      setEditWorker(null);
      await loadWorkers();
    } catch (err) {
      showToast(err.message || 'Failed to update worker.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateWorker = async (ev) => {
    ev.preventDefault();
    setSaving(true);
    try {
      await api.registerWorkerByAdmin({
        ...createForm,
        monthlyWage: Number(createForm.monthlyWage || 0),
        bankIfsc: (createForm.bankIfsc || '').trim().toUpperCase()
      });
      showToast('New ESIC worker registered successfully!', 'success');
      setCreateOpen(false);
      setCreateForm(EMPTY_CREATE);
      await loadWorkers();
    } catch (err) {
      showToast(err.message || 'Worker registration failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!confirmToggle) return;
    setSaving(true);
    try {
      const newStatus = await api.toggleWorkerStatus(confirmToggle.id);
      showToast(`Worker account ${newStatus ? 'activated' : 'deactivated'}.`, 'success');
      setConfirmToggle(null);
      await loadWorkers();
    } catch (err) {
      showToast(err.message || 'Status toggle failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const workers = workersPage?.content || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>ESIC Worker Management</h2>
          <p>Search, register, inspect, edit, and manage insured person accounts.</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <UserPlus size={16} /> Register Worker
          </button>
        )}
      </div>

      <div className="card mb-6">
        <div className="card-body">
          <form onSubmit={handleSearch} className="filter-bar">
            <div className="search-box">
              <Search size={17} />
              <input
                className="form-input"
                placeholder="Search by name, ESIC IP, Aadhaar, employer, or email..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">Search</button>
            {keyword && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => { setSearchInput(''); setKeyword(''); setPage(0); }}
              >
                Reset
              </button>
            )}
          </form>
        </div>
      </div>

      {error && (
        <div className="alert alert-error mb-4">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loading-box"><div className="spinner" /><span>Loading workers...</span></div>
        ) : workers.length === 0 ? (
          <div className="empty-state">
            <Users size={38} color="#94a3b8" />
            <h4>No Workers Found</h4>
            <p>Adjust your search or register a new ESIC worker.</p>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Worker</th>
                    <th>ESIC IP No.</th>
                    <th>Aadhaar</th>
                    <th>Employer</th>
                    <th>Monthly Wage</th>
                    <th>Location</th>
                    <th>Status</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {workers.map((w) => (
                    <tr key={w.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{w.fullName}</div>
                        <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>{w.email}</div>
                      </td>
                      <td style={{ fontWeight: 600 }}>{w.esicIpNumber}</td>
                      <td>{w.aadhaarNumber}</td>
                      <td>{w.employerName}</td>
                      <td>{formatCurrency(w.monthlyWage)}</td>
                      <td>{w.district}, {w.state}</td>
                      <td><ActiveBadge active={w.active} /></td>
                      {isAdmin && (
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => openEdit(w)}
                              title="Edit Worker"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              className={`btn btn-sm ${w.active ? 'btn-danger' : 'btn-success'}`}
                              onClick={() => setConfirmToggle(w)}
                              title={w.active ? 'Deactivate' : 'Activate'}
                            >
                              <Power size={14} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <span>
                Page {(workersPage?.number || 0) + 1} of {Math.max(1, workersPage?.totalPages || 1)} ({workersPage?.totalElements || 0} workers)
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-outline btn-sm" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </button>
                <button className="btn btn-outline btn-sm" disabled={workersPage?.last} onClick={() => setPage((p) => p + 1)}>
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Edit Worker Modal */}
      {editWorker && (
        <div className="modal-backdrop" onClick={() => setEditWorker(null)}>
          <div className="modal-box lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Worker – {editWorker.esicIpNumber}</h3>
              <button className="modal-close" onClick={() => setEditWorker(null)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className="form-input" required value={editForm.fullName} onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Employer Name</label>
                    <input className="form-input" value={editForm.employerName} onChange={(e) => setEditForm({ ...editForm, employerName: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Monthly Wage (₹)</label>
                    <input type="number" className="form-input" value={editForm.monthlyWage} onChange={(e) => setEditForm({ ...editForm, monthlyWage: e.target.value })} />
                  </div>
                  <div className="form-group col-span-2">
                    <label className="form-label">Address</label>
                    <input className="form-input" value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">District</label>
                    <input className="form-input" value={editForm.district} onChange={(e) => setEditForm({ ...editForm, district: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input className="form-input" value={editForm.state} onChange={(e) => setEditForm({ ...editForm, state: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pincode</label>
                    <input className="form-input" value={editForm.pincode} onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bank Name</label>
                    <input className="form-input" value={editForm.bankName} onChange={(e) => setEditForm({ ...editForm, bankName: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Account No.</label>
                    <input className="form-input" value={editForm.bankAccountNo} onChange={(e) => setEditForm({ ...editForm, bankAccountNo: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">IFSC</label>
                    <input className="form-input" value={editForm.bankIfsc} onChange={(e) => setEditForm({ ...editForm, bankIfsc: e.target.value.toUpperCase() })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setEditWorker(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Worker Modal */}
      {createOpen && (
        <div className="modal-backdrop" onClick={() => setCreateOpen(false)}>
          <div className="modal-box lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Register New ESIC Worker</h3>
              <button className="modal-close" onClick={() => setCreateOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleCreateWorker}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" required value={createForm.fullName} onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Email *</label><input type="email" className="form-input" required value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Password *</label><input type="password" minLength={6} className="form-input" required value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={createForm.phone} onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">ESIC IP Number *</label><input className="form-input" required value={createForm.esicIpNumber} onChange={(e) => setCreateForm({ ...createForm, esicIpNumber: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Aadhaar Number *</label><input className="form-input" required value={createForm.aadhaarNumber} onChange={(e) => setCreateForm({ ...createForm, aadhaarNumber: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Date of Birth *</label><input type="date" className="form-input" required value={createForm.dateOfBirth} onChange={(e) => setCreateForm({ ...createForm, dateOfBirth: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Gender</label><select className="form-select" value={createForm.gender} onChange={(e) => setCreateForm({ ...createForm, gender: e.target.value })}><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
                  <div className="form-group"><label className="form-label">Employer Name *</label><input className="form-input" required value={createForm.employerName} onChange={(e) => setCreateForm({ ...createForm, employerName: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Establishment Code *</label><input className="form-input" required value={createForm.establishmentCode} onChange={(e) => setCreateForm({ ...createForm, establishmentCode: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Monthly Wage (₹)</label><input type="number" className="form-input" value={createForm.monthlyWage} onChange={(e) => setCreateForm({ ...createForm, monthlyWage: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Pincode *</label><input className="form-input" required value={createForm.pincode} onChange={(e) => setCreateForm({ ...createForm, pincode: e.target.value })} /></div>
                  <div className="form-group col-span-2"><label className="form-label">Address *</label><input className="form-input" required value={createForm.address} onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">District *</label><input className="form-input" required value={createForm.district} onChange={(e) => setCreateForm({ ...createForm, district: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">State *</label><input className="form-input" required value={createForm.state} onChange={(e) => setCreateForm({ ...createForm, state: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Bank Name *</label><input className="form-input" required value={createForm.bankName} onChange={(e) => setCreateForm({ ...createForm, bankName: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Account Number *</label><input className="form-input" required value={createForm.bankAccountNo} onChange={(e) => setCreateForm({ ...createForm, bankAccountNo: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">IFSC Code *</label><input className="form-input" required value={createForm.bankIfsc} onChange={(e) => setCreateForm({ ...createForm, bankIfsc: e.target.value.toUpperCase() })} /></div>
                  <div className="form-group"><label className="form-label">Branch</label><input className="form-input" value={createForm.branchName} onChange={(e) => setCreateForm({ ...createForm, branchName: e.target.value })} /></div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setCreateOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Registering...' : 'Register Worker'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmToggle}
        title={confirmToggle?.active ? 'Deactivate Worker Account?' : 'Activate Worker Account?'}
        message={`Are you sure you want to ${confirmToggle?.active ? 'deactivate' : 'activate'} ${confirmToggle?.fullName} (IP: ${confirmToggle?.esicIpNumber})?`}
        confirmLabel={confirmToggle?.active ? 'Deactivate' : 'Activate'}
        variant={confirmToggle?.active ? 'danger' : 'success'}
        loading={saving}
        onConfirm={handleToggleStatus}
        onCancel={() => setConfirmToggle(null)}
      />
    </div>
  );
}
