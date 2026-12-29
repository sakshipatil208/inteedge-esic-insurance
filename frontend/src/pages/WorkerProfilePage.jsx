import React, { useEffect, useState } from 'react';
import { User, Save, AlertCircle, CheckCircle2, Building2, Landmark } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/format';

export default function WorkerProfilePage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    api.getMyWorkerProfile()
      .then((data) => {
        setProfile(data);
        setForm({
          fullName: data.fullName || '',
          phone: data.phone || '',
          employerName: data.employerName || '',
          monthlyWage: data.monthlyWage ?? '',
          address: data.address || '',
          state: data.state || '',
          district: data.district || '',
          pincode: data.pincode || '',
          bankName: data.bankName || '',
          bankAccountNo: data.bankAccountNo || '',
          bankIfsc: data.bankIfsc || '',
          branchName: data.branchName || ''
        });
      })
      .catch((err) => setError(err.message || 'Unable to load profile.'))
      .finally(() => setLoading(false));
  }, []);

  const setField = (k, v) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    if (fieldErrors[k]) setFieldErrors((prev) => ({ ...prev, [k]: '' }));
    if (successMsg) setSuccessMsg('');
  };

  const validate = () => {
    const e = {};
    if (!form.fullName?.trim()) e.fullName = 'Full name is required.';
    if (form.pincode && !/^[0-9]{6}$/.test(form.pincode.trim())) e.pincode = 'Pincode must be 6 digits.';
    if (form.bankIfsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.bankIfsc.trim().toUpperCase())) {
      e.bankIfsc = 'Invalid IFSC format.';
    }
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async (ev) => {
    ev.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!validate()) return;

    setSaving(true);
    try {
      await api.updateWorker(profile.workerId, {
        ...form,
        bankIfsc: form.bankIfsc?.trim().toUpperCase(),
        monthlyWage: form.monthlyWage ? Number(form.monthlyWage) : null
      });
      await refreshUser();
      setSuccessMsg('Your personal and bank information has been updated successfully.');
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <span>Loading worker profile...</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="alert alert-error">
        <AlertCircle size={18} />
        <span>{error || 'Worker profile not found.'}</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>My ESIC Profile</h2>
          <p>View your statutory identifiers and keep your contact, employer, and bank details updated.</p>
        </div>
      </div>

      {/* Read-only Identity Banner */}
      <div className="card mb-6">
        <div
          style={{
            background: 'linear-gradient(135deg, var(--navy-900), var(--navy-700))',
            color: 'white',
            padding: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                fontWeight: 800
              }}
            >
              {(profile.fullName || 'W').charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 style={{ fontSize: 21, fontWeight: 800 }}>{profile.fullName}</h3>
              <div style={{ fontSize: 13.5, color: '#bfdbfe' }}>{profile.email}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 11, color: '#93c5fd', textTransform: 'uppercase', fontWeight: 700 }}>ESIC IP Number</div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{profile.esicIpNumber}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#93c5fd', textTransform: 'uppercase', fontWeight: 700 }}>Aadhaar</div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{profile.aadhaarNumber}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#93c5fd', textTransform: 'uppercase', fontWeight: 700 }}>DOB</div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{formatDate(profile.dateOfBirth)}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#93c5fd', textTransform: 'uppercase', fontWeight: 700 }}>Monthly Wage</div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{formatCurrency(profile.monthlyWage)}</div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error mb-4">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="alert alert-success mb-4">
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} noValidate>
        <div className="card mb-6">
          <div className="card-header">
            <div className="card-title"><User size={18} color="#1d4ed8" /> Personal &amp; Address Information</div>
          </div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name <span className="req">*</span></label>
                <input className={`form-input ${fieldErrors.fullName ? 'error' : ''}`} value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} />
                {fieldErrors.fullName && <span className="form-error">{fieldErrors.fullName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
              </div>
              <div className="form-group col-span-2">
                <label className="form-label">Residential Address</label>
                <input className="form-input" value={form.address} onChange={(e) => setField('address', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">District</label>
                <input className="form-input" value={form.district} onChange={(e) => setField('district', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input className="form-input" value={form.state} onChange={(e) => setField('state', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Pincode</label>
                <input className={`form-input ${fieldErrors.pincode ? 'error' : ''}`} maxLength={6} value={form.pincode} onChange={(e) => setField('pincode', e.target.value)} />
                {fieldErrors.pincode && <span className="form-error">{fieldErrors.pincode}</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="grid-2 mb-6">
          <div className="card">
            <div className="card-header">
              <div className="card-title"><Building2 size={18} color="#1d4ed8" /> Employment Details</div>
            </div>
            <div className="card-body">
              <div className="form-group mb-4">
                <label className="form-label">Establishment Code</label>
                <input className="form-input" value={profile.establishmentCode || ''} disabled style={{ background: 'var(--slate-100)' }} />
              </div>
              <div className="form-group mb-4">
                <label className="form-label">Employer Name</label>
                <input className="form-input" value={form.employerName} onChange={(e) => setField('employerName', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Monthly Wage (₹)</label>
                <input type="number" className="form-input" value={form.monthlyWage} onChange={(e) => setField('monthlyWage', e.target.value)} />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title"><Landmark size={18} color="#1d4ed8" /> Bank Account Details</div>
            </div>
            <div className="card-body">
              <div className="form-group mb-4">
                <label className="form-label">Bank Name</label>
                <input className="form-input" value={form.bankName} onChange={(e) => setField('bankName', e.target.value)} />
              </div>
              <div className="form-group mb-4">
                <label className="form-label">Account Number</label>
                <input className="form-input" value={form.bankAccountNo} onChange={(e) => setField('bankAccountNo', e.target.value)} />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">IFSC Code</label>
                  <input className={`form-input ${fieldErrors.bankIfsc ? 'error' : ''}`} value={form.bankIfsc} onChange={(e) => setField('bankIfsc', e.target.value.toUpperCase())} />
                  {fieldErrors.bankIfsc && <span className="form-error">{fieldErrors.bankIfsc}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Branch</label>
                  <input className="form-input" value={form.branchName} onChange={(e) => setField('branchName', e.target.value)} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={18} />
            {saving ? 'Saving Changes...' : 'Save Profile Updates'}
          </button>
        </div>
      </form>
    </div>
  );
}
