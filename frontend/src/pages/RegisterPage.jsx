import React, { useState } from 'react';
import { UserPlus, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { useToast } from '../context/ToastContext';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  esicIpNumber: '',
  aadhaarNumber: '',
  dateOfBirth: '',
  gender: 'Male',
  employerName: '',
  establishmentCode: '',
  monthlyWage: '18500',
  address: '',
  state: '',
  district: '',
  pincode: '',
  bankName: '',
  bankAccountNo: '',
  bankIfsc: '',
  branchName: ''
};

export default function RegisterPage() {
  const { register } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email.';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    if (form.phone && !/^[0-9+\-\s]{10,15}$/.test(form.phone.trim())) e.phone = 'Enter a valid phone number.';
    if (!form.esicIpNumber.trim()) e.esicIpNumber = 'ESIC IP Number is required.';
    if (!form.aadhaarNumber.trim()) e.aadhaarNumber = 'Aadhaar Number is required.';
    if (!form.dateOfBirth) e.dateOfBirth = 'Date of birth is required.';
    if (!form.employerName.trim()) e.employerName = 'Employer name is required.';
    if (!form.establishmentCode.trim()) e.establishmentCode = 'Establishment code is required.';
    if (!form.monthlyWage || Number(form.monthlyWage) <= 0) e.monthlyWage = 'Enter a valid monthly wage.';
    if (!form.address.trim()) e.address = 'Address is required.';
    if (!form.state.trim()) e.state = 'State is required.';
    if (!form.district.trim()) e.district = 'District is required.';
    if (!/^[0-9]{6}$/.test(form.pincode.trim())) e.pincode = 'Enter a valid 6-digit pincode.';
    if (!form.bankName.trim()) e.bankName = 'Bank name is required.';
    if (!form.bankAccountNo.trim()) e.bankAccountNo = 'Bank account number is required.';
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.bankIfsc.trim().toUpperCase())) {
      e.bankIfsc = 'Enter a valid IFSC code (e.g., SBIN0001452).';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setApiError('');
    if (!validate()) {
      showToast('Please correct the highlighted fields.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        bankIfsc: form.bankIfsc.trim().toUpperCase(),
        monthlyWage: Number(form.monthlyWage)
      };
      delete payload.confirmPassword;

      await register(payload);
      showToast('Worker registration successful! Redirecting to dashboard...', 'success');
      navigate('/worker/dashboard');
    } catch (err) {
      setApiError(err.message || 'Registration failed.');
      if (err.fieldErrors) setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card wide">
        <div className="auth-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <ShieldCheck size={24} color="#60a5fa" />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#bfdbfe' }}>
              ESIC Insured Person Enrollment
            </span>
          </div>
          <h2>Worker Registration</h2>
          <p>Register your ESIC profile to enroll in statutory schemes and submit claims online.</p>
        </div>

        <div className="auth-body">
          {apiError && (
            <div className="alert alert-error mb-4">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <h4 style={{ color: 'var(--navy-900)', marginBottom: 12, fontSize: 15 }}>1. Account &amp; Personal Details</h4>
            <div className="form-grid mb-6">
              <div className="form-group">
                <label className="form-label">Full Name <span className="req">*</span></label>
                <input className={`form-input ${errors.fullName ? 'error' : ''}`} value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} placeholder="e.g., Arjun Verma" />
                {errors.fullName && <span className="form-error">{errors.fullName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Email Address <span className="req">*</span></label>
                <input type="email" className={`form-input ${errors.email ? 'error' : ''}`} value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="arjun@example.com" />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Password <span className="req">*</span></label>
                <input type="password" className={`form-input ${errors.password ? 'error' : ''}`} value={form.password} onChange={(e) => setField('password', e.target.value)} placeholder="Minimum 6 characters" />
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password <span className="req">*</span></label>
                <input type="password" className={`form-input ${errors.confirmPassword ? 'error' : ''}`} value={form.confirmPassword} onChange={(e) => setField('confirmPassword', e.target.value)} placeholder="Re-enter password" />
                {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className={`form-input ${errors.phone ? 'error' : ''}`} value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="+91-9876543210" />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Date of Birth <span className="req">*</span></label>
                <input type="date" className={`form-input ${errors.dateOfBirth ? 'error' : ''}`} value={form.dateOfBirth} onChange={(e) => setField('dateOfBirth', e.target.value)} />
                {errors.dateOfBirth && <span className="form-error">{errors.dateOfBirth}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select className="form-select" value={form.gender} onChange={(e) => setField('gender', e.target.value)}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Aadhaar Number <span className="req">*</span></label>
                <input className={`form-input ${errors.aadhaarNumber ? 'error' : ''}`} value={form.aadhaarNumber} onChange={(e) => setField('aadhaarNumber', e.target.value)} placeholder="XXXX-XXXX-XXXX" />
                {errors.aadhaarNumber && <span className="form-error">{errors.aadhaarNumber}</span>}
              </div>
            </div>

            <h4 style={{ color: 'var(--navy-900)', marginBottom: 12, fontSize: 15 }}>2. ESIC &amp; Employment Details</h4>
            <div className="form-grid mb-6">
              <div className="form-group">
                <label className="form-label">ESIC IP Number <span className="req">*</span></label>
                <input className={`form-input ${errors.esicIpNumber ? 'error' : ''}`} value={form.esicIpNumber} onChange={(e) => setField('esicIpNumber', e.target.value)} placeholder="10-digit IP Number" />
                {errors.esicIpNumber && <span className="form-error">{errors.esicIpNumber}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Monthly Wage (₹) <span className="req">*</span></label>
                <input type="number" className={`form-input ${errors.monthlyWage ? 'error' : ''}`} value={form.monthlyWage} onChange={(e) => setField('monthlyWage', e.target.value)} />
                {errors.monthlyWage && <span className="form-error">{errors.monthlyWage}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Employer Name <span className="req">*</span></label>
                <input className={`form-input ${errors.employerName ? 'error' : ''}`} value={form.employerName} onChange={(e) => setField('employerName', e.target.value)} placeholder="Company / Factory Name" />
                {errors.employerName && <span className="form-error">{errors.employerName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Establishment Code <span className="req">*</span></label>
                <input className={`form-input ${errors.establishmentCode ? 'error' : ''}`} value={form.establishmentCode} onChange={(e) => setField('establishmentCode', e.target.value)} placeholder="e.g., MH-PUN-0029384-000" />
                {errors.establishmentCode && <span className="form-error">{errors.establishmentCode}</span>}
              </div>
            </div>

            <h4 style={{ color: 'var(--navy-900)', marginBottom: 12, fontSize: 15 }}>3. Residential Address</h4>
            <div className="form-grid mb-6">
              <div className="form-group col-span-2">
                <label className="form-label">Full Address <span className="req">*</span></label>
                <input className={`form-input ${errors.address ? 'error' : ''}`} value={form.address} onChange={(e) => setField('address', e.target.value)} placeholder="House/Flat No, Street, Locality" />
                {errors.address && <span className="form-error">{errors.address}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">State <span className="req">*</span></label>
                <input className={`form-input ${errors.state ? 'error' : ''}`} value={form.state} onChange={(e) => setField('state', e.target.value)} placeholder="Maharashtra" />
                {errors.state && <span className="form-error">{errors.state}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">District <span className="req">*</span></label>
                <input className={`form-input ${errors.district ? 'error' : ''}`} value={form.district} onChange={(e) => setField('district', e.target.value)} placeholder="Pune" />
                {errors.district && <span className="form-error">{errors.district}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Pincode <span className="req">*</span></label>
                <input className={`form-input ${errors.pincode ? 'error' : ''}`} value={form.pincode} onChange={(e) => setField('pincode', e.target.value)} placeholder="411019" maxLength={6} />
                {errors.pincode && <span className="form-error">{errors.pincode}</span>}
              </div>
            </div>

            <h4 style={{ color: 'var(--navy-900)', marginBottom: 12, fontSize: 15 }}>4. Bank Account Details (Direct Benefit Transfer)</h4>
            <div className="form-grid mb-6">
              <div className="form-group">
                <label className="form-label">Bank Name <span className="req">*</span></label>
                <input className={`form-input ${errors.bankName ? 'error' : ''}`} value={form.bankName} onChange={(e) => setField('bankName', e.target.value)} placeholder="State Bank of India" />
                {errors.bankName && <span className="form-error">{errors.bankName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Account Number <span className="req">*</span></label>
                <input className={`form-input ${errors.bankAccountNo ? 'error' : ''}`} value={form.bankAccountNo} onChange={(e) => setField('bankAccountNo', e.target.value)} placeholder="Account number" />
                {errors.bankAccountNo && <span className="form-error">{errors.bankAccountNo}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">IFSC Code <span className="req">*</span></label>
                <input className={`form-input ${errors.bankIfsc ? 'error' : ''}`} value={form.bankIfsc} onChange={(e) => setField('bankIfsc', e.target.value.toUpperCase())} placeholder="SBIN0001452" />
                {errors.bankIfsc && <span className="form-error">{errors.bankIfsc}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Branch Name</label>
                <input className="form-input" value={form.branchName} onChange={(e) => setField('branchName', e.target.value)} placeholder="Optional branch name" />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={submitting}>
              <UserPlus size={18} />
              {submitting ? 'Registering Worker...' : 'Complete Registration'}
            </button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center', fontSize: 13.5, color: 'var(--slate-600)' }}>
            Already registered?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              style={{ background: 'none', border: 'none', color: 'var(--blue-600)', fontWeight: 700, cursor: 'pointer' }}
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
