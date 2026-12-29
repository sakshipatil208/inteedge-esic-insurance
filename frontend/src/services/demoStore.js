const STORE_KEY = 'inteedge_esic_standalone_v1';

function nowIso() {
  return new Date().toISOString().slice(0, 19);
}

function daysAgo(days) {
  return new Date(Date.now() - days * 86400000).toISOString().slice(0, 19);
}

function createInitialData() {
  return {
    nextIds: { user: 8, worker: 5, policy: 8, claim: 6, doc: 9, history: 14, notif: 7 },
    users: [
      { id: 1, email: 'admin@inteedge.gov.in', password: 'admin123', fullName: 'Dr. Rajeshwar Rao (Joint Director)', phone: '+91-9811002233', role: 'ROLE_ADMIN', active: true, createdAt: daysAgo(120) },
      { id: 2, email: 'officer.verma@esic.gov.in', password: 'officer123', fullName: 'Kavita Verma (Claims Officer)', phone: '+91-9877112244', role: 'ROLE_OFFICER', active: true, createdAt: daysAgo(110) },
      { id: 3, email: 'officer.sharma@esic.gov.in', password: 'officer123', fullName: 'Sunil Sharma (Branch Officer)', phone: '+91-9877334455', role: 'ROLE_OFFICER', active: true, createdAt: daysAgo(105) },
      { id: 4, email: 'ramesh.kumar@worker.in', password: 'worker123', fullName: 'Ramesh Kumar', phone: '+91-9812345678', role: 'ROLE_WORKER', active: true, createdAt: daysAgo(90) },
      { id: 5, email: 'priya.sharma@worker.in', password: 'worker123', fullName: 'Priya Sharma', phone: '+91-9823456789', role: 'ROLE_WORKER', active: true, createdAt: daysAgo(80) },
      { id: 6, email: 'suresh.patel@worker.in', password: 'worker123', fullName: 'Suresh Patel', phone: '+91-9834567890', role: 'ROLE_WORKER', active: true, createdAt: daysAgo(70) },
      { id: 7, email: 'anita.devi@worker.in', password: 'worker123', fullName: 'Anita Devi', phone: '+91-9845678901', role: 'ROLE_WORKER', active: true, createdAt: daysAgo(60) }
    ],
    workers: [
      { id: 1, userId: 4, esicIpNumber: '1102938475', aadhaarNumber: '4521-8890-1234', dateOfBirth: '1989-06-15', gender: 'Male', employerName: 'Tata Steel Processing Ltd', establishmentCode: 'MH-PUN-0029384-000', monthlyWage: 21500, address: 'Flat 304, Shanti Nagar, Chinchwad', state: 'Maharashtra', district: 'Pune', pincode: '411019', bankName: 'State Bank of India', bankAccountNo: '30492817263', bankIfsc: 'SBIN0001452', branchName: 'Chinchwad Station', createdAt: daysAgo(90) },
      { id: 2, userId: 5, esicIpNumber: '1108273645', aadhaarNumber: '7812-3344-9021', dateOfBirth: '1993-11-20', gender: 'Female', employerName: 'Infosys BPM Services Ltd', establishmentCode: 'KA-BLR-0081273-000', monthlyWage: 24000, address: 'Apt 12B, Green Glen Layout, Bellandur', state: 'Karnataka', district: 'Bengaluru Urban', pincode: '560103', bankName: 'HDFC Bank', bankAccountNo: '50100293847561', bankIfsc: 'HDFC0000287', branchName: 'Bellandur Hub', createdAt: daysAgo(80) },
      { id: 3, userId: 6, esicIpNumber: '1109988776', aadhaarNumber: '9901-4455-6677', dateOfBirth: '1986-04-02', gender: 'Male', employerName: 'Gujarat Ambuja Exports Ltd', establishmentCode: 'GJ-AHM-0099881-000', monthlyWage: 19800, address: 'Plot 88, GIDC Industrial Estate, Vatva', state: 'Gujarat', district: 'Ahmedabad', pincode: '382445', bankName: 'Bank of Baroda', bankAccountNo: '19280100023456', bankIfsc: 'BARB0VADODR', branchName: 'Vatva Industrial Area', createdAt: daysAgo(70) },
      { id: 4, userId: 7, esicIpNumber: '1105544332', aadhaarNumber: '2365-7788-9900', dateOfBirth: '1995-08-14', gender: 'Female', employerName: 'Delhi Metro Rail Contractors Ltd', establishmentCode: 'DL-DEL-0055441-000', monthlyWage: 18200, address: 'H.No 45, Gali No 2, Rohini Sector 16', state: 'Delhi', district: 'North West Delhi', pincode: '110089', bankName: 'Punjab National Bank', bankAccountNo: '0459000100987654', bankIfsc: 'PUNB0045900', branchName: 'Rohini Branch', createdAt: daysAgo(60) }
    ],
    policies: [
      { id: 1, policyCode: 'ESIC-MED-01', title: 'Medical Benefit Scheme', category: 'Medical', description: 'Provides comprehensive medical care from basic dispensary consultation to super-specialty tertiary hospital treatment for insured workers and their dependent family members without upper ceiling.', maxCoverageAmount: 500000, wagePercentage: 100, minContributionMonths: 3, eligibilityCriteria: 'Insured person entering insurable employment with active ESIC e-Pehchan card from day one.', requiredDocuments: 'Doctor Prescription, Hospital Admission Slip, Diagnostic Investigation Reports, ESIC Pehchan Card', icon: 'Stethoscope', active: true, createdAt: daysAgo(120) },
      { id: 2, policyCode: 'ESIC-SICK-02', title: 'Standard Sickness Benefit', category: 'Sickness', description: 'Cash compensation paid to an insured worker during temporary certified illness up to 91 days in any 2 consecutive benefit periods, payable at 70% of average daily wage.', maxCoverageAmount: 35000, wagePercentage: 70, minContributionMonths: 9, eligibilityCriteria: 'Worker must have contributed for not less than 78 days in the corresponding contribution period.', requiredDocuments: 'Form-8 Certificate of Sickness, Medical Certificate signed by IMO, Official Attendance / Leave record', icon: 'Activity', active: true, createdAt: daysAgo(120) },
      { id: 3, policyCode: 'ESIC-MAT-03', title: 'Maternity Benefit Scheme', category: 'Maternity', description: 'Full cash payment for confinement, miscarriage, or sickness arising out of pregnancy up to 26 weeks (extendable by 1 month on medical advice) at 100% of average daily wage.', maxCoverageAmount: 85000, wagePercentage: 100, minContributionMonths: 9, eligibilityCriteria: 'Insured woman worker having contributed for at least 70 days in two preceding contribution periods.', requiredDocuments: 'Form-19 Notice of Pregnancy, Obstetrician Ultrasound Report, Expected Confinement Certificate, Bank Proof', icon: 'HeartPulse', active: true, createdAt: daysAgo(120) },
      { id: 4, policyCode: 'ESIC-DIS-04', title: 'Temporary / Permanent Disablement Benefit', category: 'Disablement', description: 'Cash benefit paid in case of temporary or permanent disability arising from employment accident or occupational hazard. Temporary benefit paid at 90% wage until recovery; permanent benefit provided as lifelong pension.', maxCoverageAmount: 150000, wagePercentage: 90, minContributionMonths: 1, eligibilityCriteria: 'Employment injury or occupational hazard sustained during and in the course of insurable employment.', requiredDocuments: 'Form-16 Accident Report from Employer, Hospital Discharge Summary, Medical Board Disability Assessment', icon: 'Accessibility', active: true, createdAt: daysAgo(120) },
      { id: 5, policyCode: 'ESIC-DEP-05', title: "Dependants' Benefit Scheme", category: 'Dependants', description: 'Monthly pension paid to dependants of an insured worker who dies as a result of employment injury. Payable at 90% of daily wage distributed among widow and children.', maxCoverageAmount: 300000, wagePercentage: 90, minContributionMonths: 1, eligibilityCriteria: 'Death of insured worker due to occupational accident or employment disease with verified dependency.', requiredDocuments: 'Death Certificate, Form-18 Dependant Claim, Post-Mortem Report, Legal Heir / Family Certificate', icon: 'Users', active: true, createdAt: daysAgo(120) },
      { id: 6, policyCode: 'ESIC-UNEMP-06', title: 'Atal Beemit Vyakti Kalyan Yojana', category: 'Unemployment', description: 'Cash relief directly deposited in bank account during involuntary unemployment or retrenchment. Benefit payable for up to 90 days at 50% average daily wage.', maxCoverageAmount: 50000, wagePercentage: 50, minContributionMonths: 24, eligibilityCriteria: 'Minimum 2 years of insurable employment with at least 78 days contribution in preceding 4 periods.', requiredDocuments: 'Retrenchment / Relieving Letter from Employer, Aadhaar Card, Bank Account Details, Non-employment affidavit', icon: 'Briefcase', active: true, createdAt: daysAgo(120) },
      { id: 7, policyCode: 'ESIC-FUN-07', title: 'Funeral Expenses Benefit', category: 'Funeral', description: 'Lump sum cash grant of ₹15,000 paid to the eldest surviving member of the family or person incurring funeral expenditure upon the demise of an insured worker.', maxCoverageAmount: 15000, wagePercentage: 100, minContributionMonths: 1, eligibilityCriteria: 'Insured worker registered in ESIC database at time of death.', requiredDocuments: 'Death Certificate, Funeral Expense Declaration, Receipt of Cremation / Burial, Claimant Identity Proof', icon: 'FileText', active: true, createdAt: daysAgo(120) }
    ],
    workerPolicies: [
      { workerId: 1, policyId: 1 }, { workerId: 1, policyId: 2 }, { workerId: 1, policyId: 4 },
      { workerId: 2, policyId: 1 }, { workerId: 2, policyId: 3 },
      { workerId: 3, policyId: 1 }, { workerId: 3, policyId: 4 }, { workerId: 3, policyId: 6 },
      { workerId: 4, policyId: 1 }, { workerId: 4, policyId: 2 }
    ],
    claims: [
      { id: 1, claimNumber: 'CLM-2026-00101', workerId: 1, policyId: 2, claimAmount: 14500, approvedAmount: 14500, incidentDate: daysAgo(22).slice(0, 10), hospitalOrEmployerName: 'ESIC Model Hospital, Chinchwad', diagnosisOrReason: 'Acute viral fever and respiratory distress requiring 14 days medically certified rest', status: 'APPROVED', assignedOfficerId: 2, officerRemarks: 'All Form-8 sickness certificates and IMO signatures verified. Payout sanctioned for 14 days at 70% daily wage rate.', additionalDocRequested: null, createdAt: daysAgo(18), updatedAt: daysAgo(12) },
      { id: 2, claimNumber: 'CLM-2026-00102', workerId: 2, policyId: 3, claimAmount: 65000, approvedAmount: null, incidentDate: daysAgo(14).slice(0, 10), hospitalOrEmployerName: 'Cloudnine Hospital, Bellandur', diagnosisOrReason: 'Maternity leave claim for 26 weeks confinement and delivery of healthy child', status: 'UNDER_REVIEW', assignedOfficerId: 2, officerRemarks: 'Initial review in progress. Verifying Form-19 and contribution days in previous 2 quarters.', additionalDocRequested: null, createdAt: daysAgo(10), updatedAt: daysAgo(7) },
      { id: 3, claimNumber: 'CLM-2026-00103', workerId: 3, policyId: 4, claimAmount: 38000, approvedAmount: null, incidentDate: daysAgo(8).slice(0, 10), hospitalOrEmployerName: 'Shalby Multi-Specialty Hospital, Naroda', diagnosisOrReason: 'Right wrist fracture and ligament strain while operating packing machinery at plant', status: 'DOCS_REQUIRED', assignedOfficerId: 3, officerRemarks: 'Employer Form-16 accident report submitted has incomplete supervisor signature. Please upload attested plant accident report.', additionalDocRequested: 'Attested Form-16 Plant Accident Report with Factory Inspector Stamp', createdAt: daysAgo(6), updatedAt: daysAgo(4) },
      { id: 4, claimNumber: 'CLM-2026-00104', workerId: 4, policyId: 1, claimAmount: 18200, approvedAmount: null, incidentDate: daysAgo(4).slice(0, 10), hospitalOrEmployerName: 'Max Super Speciality Hospital, Shalimar Bagh', diagnosisOrReason: 'Emergency laparoscopic appendectomy during severe abdominal colic', status: 'PENDING', assignedOfficerId: null, officerRemarks: null, additionalDocRequested: null, createdAt: daysAgo(2), updatedAt: daysAgo(2) },
      { id: 5, claimNumber: 'CLM-2026-00105', workerId: 1, policyId: 4, claimAmount: 28000, approvedAmount: 28000, incidentDate: daysAgo(50).slice(0, 10), hospitalOrEmployerName: 'Ruby Hall Clinic, Pune', diagnosisOrReason: 'Temporary disablement due to machinery burn on left forearm while on duty', status: 'DISBURSED', assignedOfficerId: 3, officerRemarks: 'Claim approved by Medical Board and disbursed directly via PFMS to State Bank of India account.', additionalDocRequested: null, createdAt: daysAgo(45), updatedAt: daysAgo(30) }
    ],
    documents: [
      { id: 1, claimId: 1, documentType: 'Medical Certificate', originalFileName: 'Medical_Fitness_Cert_Form8.pdf', fileContentType: 'application/pdf', fileSize: 245760, verificationStatus: 'VERIFIED', verificationRemarks: 'Verified with ESIC dispensary doctor record', uploadedAt: daysAgo(18), dataUrl: null },
      { id: 2, claimId: 1, documentType: 'Prescription Slip', originalFileName: 'ESIC_Pharmacy_Rx_0122.pdf', fileContentType: 'application/pdf', fileSize: 184320, verificationStatus: 'VERIFIED', verificationRemarks: 'Prescription matches hospital admission book', uploadedAt: daysAgo(18), dataUrl: null },
      { id: 3, claimId: 2, documentType: 'Notice of Pregnancy (Form-19)', originalFileName: 'Form19_Maternity_Notice.pdf', fileContentType: 'application/pdf', fileSize: 312450, verificationStatus: 'VERIFIED', verificationRemarks: 'Form 19 signed and dated appropriately', uploadedAt: daysAgo(10), dataUrl: null },
      { id: 4, claimId: 2, documentType: 'Doctor Confinement Certificate', originalFileName: 'Obstetrics_Confinement_Cert.pdf', fileContentType: 'application/pdf', fileSize: 421000, verificationStatus: 'PENDING', verificationRemarks: 'Under cross-verification with hospital database', uploadedAt: daysAgo(10), dataUrl: null },
      { id: 5, claimId: 3, documentType: 'Hospital Discharge Summary', originalFileName: 'Shalby_Orthopedic_Discharge.pdf', fileContentType: 'application/pdf', fileSize: 548900, verificationStatus: 'VERIFIED', verificationRemarks: 'Discharge summary confirms workplace fracture', uploadedAt: daysAgo(6), dataUrl: null },
      { id: 6, claimId: 3, documentType: 'Employer Accident Report (Form-16)', originalFileName: 'Form16_Employer_Incident.pdf', fileContentType: 'application/pdf', fileSize: 198200, verificationStatus: 'REJECTED', verificationRemarks: 'Supervisor signature omitted on page 2. Resubmission required.', uploadedAt: daysAgo(6), dataUrl: null },
      { id: 7, claimId: 4, documentType: 'Emergency Admission Report', originalFileName: 'Emergency_Max_Admission.pdf', fileContentType: 'application/pdf', fileSize: 389200, verificationStatus: 'PENDING', verificationRemarks: 'Pending assignment to medical verification officer', uploadedAt: daysAgo(2), dataUrl: null },
      { id: 8, claimId: 5, documentType: 'Medical Board Disability Certificate', originalFileName: 'Medical_Board_Evaluation_Cert.pdf', fileContentType: 'application/pdf', fileSize: 612000, verificationStatus: 'VERIFIED', verificationRemarks: 'Disability assessed at 12% temporary impairment', uploadedAt: daysAgo(45), dataUrl: null }
    ],
    histories: [
      { id: 1, claimId: 1, fromStatus: 'NEW', toStatus: 'PENDING', remarks: 'Claim registered successfully by worker Ramesh Kumar', changedByName: 'Ramesh Kumar', createdAt: daysAgo(18) },
      { id: 2, claimId: 1, fromStatus: 'PENDING', toStatus: 'UNDER_REVIEW', remarks: 'Assigned to Claims Officer Kavita Verma for document inspection', changedByName: 'Kavita Verma (Claims Officer)', createdAt: daysAgo(16) },
      { id: 3, claimId: 1, fromStatus: 'UNDER_REVIEW', toStatus: 'DOCS_VERIFIED', remarks: 'Medical certificate and prescription slips found valid and genuine', changedByName: 'Kavita Verma (Claims Officer)', createdAt: daysAgo(14) },
      { id: 4, claimId: 1, fromStatus: 'DOCS_VERIFIED', toStatus: 'APPROVED', remarks: 'Claim sanctioned for ₹14,500. Payout schedule queued for release', changedByName: 'Kavita Verma (Claims Officer)', createdAt: daysAgo(12) },
      { id: 5, claimId: 2, fromStatus: 'NEW', toStatus: 'PENDING', remarks: 'Maternity benefit claim submitted online with 2 attachments', changedByName: 'Priya Sharma', createdAt: daysAgo(10) },
      { id: 6, claimId: 2, fromStatus: 'PENDING', toStatus: 'UNDER_REVIEW', remarks: 'Officer Verma assigned. Verification of contribution window underway', changedByName: 'Kavita Verma (Claims Officer)', createdAt: daysAgo(7) },
      { id: 7, claimId: 3, fromStatus: 'NEW', toStatus: 'PENDING', remarks: 'Industrial injury disablement claim submitted by Suresh Patel', changedByName: 'Suresh Patel', createdAt: daysAgo(6) },
      { id: 8, claimId: 3, fromStatus: 'PENDING', toStatus: 'UNDER_REVIEW', remarks: 'Review started by Branch Officer Sunil Sharma', changedByName: 'Sunil Sharma (Branch Officer)', createdAt: daysAgo(5) },
      { id: 9, claimId: 3, fromStatus: 'UNDER_REVIEW', toStatus: 'DOCS_REQUIRED', remarks: 'Employer signature missing on Form-16. Additional attested document requested', changedByName: 'Sunil Sharma (Branch Officer)', createdAt: daysAgo(4) },
      { id: 10, claimId: 4, fromStatus: 'NEW', toStatus: 'PENDING', remarks: 'Emergency hospitalization reimbursement claim filed by Anita Devi', changedByName: 'Anita Devi', createdAt: daysAgo(2) },
      { id: 11, claimId: 5, fromStatus: 'NEW', toStatus: 'PENDING', remarks: 'Accident compensation claim registered', changedByName: 'Ramesh Kumar', createdAt: daysAgo(45) },
      { id: 12, claimId: 5, fromStatus: 'PENDING', toStatus: 'APPROVED', remarks: 'Disability assessed and approved by regional medical committee', changedByName: 'Sunil Sharma (Branch Officer)', createdAt: daysAgo(38) },
      { id: 13, claimId: 5, fromStatus: 'APPROVED', toStatus: 'DISBURSED', remarks: 'Amount ₹28,000 credited to worker SBI account via PFMS direct transfer', changedByName: 'Dr. Rajeshwar Rao (Joint Director)', createdAt: daysAgo(30) }
    ],
    notifications: [
      { id: 1, userId: 4, title: 'Claim CLM-2026-00101 Approved', message: 'Your Sickness Benefit claim of ₹14,500 has been verified and sanctioned.', type: 'CLAIM_UPDATE', read: false, link: '/worker/claims/1', createdAt: daysAgo(12) },
      { id: 2, userId: 5, title: 'Claim CLM-2026-00102 Under Review', message: 'Your Maternity Benefit claim is currently being inspected by Officer Kavita Verma.', type: 'CLAIM_UPDATE', read: false, link: '/worker/claims/2', createdAt: daysAgo(7) },
      { id: 3, userId: 6, title: 'Action Required: Additional Document Needed', message: 'Officer Sunil Sharma requested an attested Form-16 Plant Accident report for claim CLM-2026-00103.', type: 'CLAIM_UPDATE', read: false, link: '/worker/claims/3', createdAt: daysAgo(4) },
      { id: 4, userId: 4, title: 'Disbursement Successful: CLM-2026-00105', message: 'Compensation of ₹28,000 has been credited to your SBI account ending in 7263.', type: 'CLAIM_UPDATE', read: true, link: '/worker/claims/5', createdAt: daysAgo(30) },
      { id: 5, userId: 2, title: 'New Claim Assigned: CLM-2026-00102', message: 'Maternity benefit claim from Priya Sharma has been allocated to your review queue.', type: 'SYSTEM_INFO', read: false, link: '/officer/claims/2', createdAt: daysAgo(7) },
      { id: 6, userId: 3, title: 'New Claim Assigned: CLM-2026-00103', message: 'Disablement claim from Suresh Patel requires employer injury verification.', type: 'SYSTEM_INFO', read: true, link: '/officer/claims/3', createdAt: daysAgo(5) }
    ]
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const init = createInitialData();
  saveStore(init);
  return init;
}

function saveStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {}
}

function currentUserFromToken(store) {
  const token = localStorage.getItem('inteedge_token') || '';
  if (!token.startsWith('demo:')) return null;
  const userId = Number(token.slice(5));
  return store.users.find((u) => u.id === userId) || null;
}

function buildProfile(store, user) {
  const worker = user.role === 'ROLE_WORKER' ? store.workers.find((w) => w.userId === user.id) : null;
  return {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    active: user.active,
    ...(worker
      ? {
          workerId: worker.id,
          esicIpNumber: worker.esicIpNumber,
          aadhaarNumber: worker.aadhaarNumber,
          dateOfBirth: worker.dateOfBirth,
          gender: worker.gender,
          employerName: worker.employerName,
          establishmentCode: worker.establishmentCode,
          monthlyWage: worker.monthlyWage,
          address: worker.address,
          state: worker.state,
          district: worker.district,
          pincode: worker.pincode,
          bankName: worker.bankName,
          bankAccountNo: worker.bankAccountNo,
          bankIfsc: worker.bankIfsc,
          branchName: worker.branchName
        }
      : {})
  };
}

function buildWorkerSummary(store, worker) {
  const user = store.users.find((u) => u.id === worker.userId) || {};
  return {
    id: worker.id,
    userId: worker.userId,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    esicIpNumber: worker.esicIpNumber,
    aadhaarNumber: worker.aadhaarNumber,
    employerName: worker.employerName,
    monthlyWage: worker.monthlyWage,
    state: worker.state,
    district: worker.district,
    active: user.active !== false,
    createdAt: worker.createdAt
  };
}

function buildClaimResponse(store, claim) {
  const worker = store.workers.find((w) => w.id === claim.workerId);
  const workerUser = worker ? store.users.find((u) => u.id === worker.userId) : null;
  const policy = store.policies.find((p) => p.id === claim.policyId);
  const officer = claim.assignedOfficerId ? store.users.find((u) => u.id === claim.assignedOfficerId) : null;
  const documents = store.documents
    .filter((d) => d.claimId === claim.id)
    .map((d) => ({
      id: d.id,
      documentType: d.documentType,
      originalFileName: d.originalFileName,
      fileContentType: d.fileContentType,
      fileSize: d.fileSize,
      verificationStatus: d.verificationStatus,
      verificationRemarks: d.verificationRemarks,
      uploadedAt: d.uploadedAt,
      downloadUrl: d.dataUrl || `data:text/plain;charset=utf-8,${encodeURIComponent(`InteEdge ESIC Verification Document\nType: ${d.documentType}\nFile: ${d.originalFileName}\nStatus: ${d.verificationStatus}`)}`
    }));
  const statusHistories = store.histories
    .filter((h) => h.claimId === claim.id)
    .sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1));

  return {
    ...claim,
    workerName: workerUser?.fullName || 'Unknown',
    esicIpNumber: worker?.esicIpNumber || '',
    aadhaarNumber: worker?.aadhaarNumber || '',
    workerPhone: workerUser?.phone || '',
    workerBankDetails: worker ? `${worker.bankName} (A/c: ${worker.bankAccountNo}, IFSC: ${worker.bankIfsc})` : '',
    policyCode: policy?.policyCode || '',
    policyTitle: policy?.title || '',
    policyCategory: policy?.category || '',
    assignedOfficerName: officer?.fullName || null,
    documents,
    statusHistories
  };
}

function paginate(items, page = 0, size = 10) {
  const start = page * size;
  const slice = items.slice(start, start + size);
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  return {
    content: slice,
    number: page,
    size,
    totalElements: items.length,
    totalPages,
    last: page >= totalPages - 1,
    first: page === 0
  };
}

function addNotification(store, userId, title, message, type = 'CLAIM_UPDATE', link = '/') {
  if (!userId) return;
  store.notifications.unshift({
    id: store.nextIds.notif++,
    userId,
    title,
    message,
    type,
    read: false,
    link,
    createdAt: nowIso()
  });
}

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve) => {
    if (!file || file.size > 1024 * 1024) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export const demoApi = {
  async health() {
    return { status: 'UP', database: 'Browser Storage (Standalone)', databaseConnected: true, timestamp: nowIso() };
  },

  async login({ email, password }) {
    const store = loadStore();
    const user = store.users.find((u) => u.email.toLowerCase() === (email || '').trim().toLowerCase());
    if (!user || user.password !== password) fail('Invalid email or password', 401);
    if (!user.active) fail('This account is currently disabled. Please contact the administrator.', 400);
    const worker = store.workers.find((w) => w.userId === user.id);
    return {
      token: `demo:${user.id}`,
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      workerId: worker?.id || null,
      esicIpNumber: worker?.esicIpNumber || null
    };
  },

  async register(payload) {
    const store = loadStore();
    const email = (payload.email || '').trim().toLowerCase();
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      fail('An account with this email address already exists.');
    }
    if (store.workers.some((w) => w.esicIpNumber === payload.esicIpNumber.trim())) {
      fail(`An ESIC Insured Person record already exists with IP number: ${payload.esicIpNumber}`);
    }
    if (store.workers.some((w) => w.aadhaarNumber === payload.aadhaarNumber.trim())) {
      fail('An account with this Aadhaar number already exists.');
    }
    const userId = store.nextIds.user++;
    const workerId = store.nextIds.worker++;
    const user = {
      id: userId,
      email,
      password: payload.password,
      fullName: payload.fullName.trim(),
      phone: payload.phone || '',
      role: 'ROLE_WORKER',
      active: true,
      createdAt: nowIso()
    };
    const worker = {
      id: workerId,
      userId,
      esicIpNumber: payload.esicIpNumber.trim(),
      aadhaarNumber: payload.aadhaarNumber.trim(),
      dateOfBirth: payload.dateOfBirth,
      gender: payload.gender || 'Male',
      employerName: payload.employerName.trim(),
      establishmentCode: payload.establishmentCode.trim(),
      monthlyWage: Number(payload.monthlyWage || 18500),
      address: payload.address.trim(),
      state: payload.state.trim(),
      district: payload.district.trim(),
      pincode: payload.pincode.trim(),
      bankName: payload.bankName.trim(),
      bankAccountNo: payload.bankAccountNo.trim(),
      bankIfsc: payload.bankIfsc.trim().toUpperCase(),
      branchName: payload.branchName || '',
      createdAt: nowIso()
    };
    store.users.push(user);
    store.workers.push(worker);
    store.policies
      .filter((p) => p.active && (p.policyCode === 'ESIC-MED-01' || p.policyCode === 'ESIC-SICK-02'))
      .forEach((p) => store.workerPolicies.push({ workerId, policyId: p.id }));
    addNotification(store, userId, 'Welcome to InteEdge ESIC Portal', `Your ESIC registration (IP: ${worker.esicIpNumber}) is successful.`, 'SYSTEM_INFO', '/worker/profile');
    saveStore(store);
    return {
      token: `demo:${userId}`,
      userId,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      workerId,
      esicIpNumber: worker.esicIpNumber
    };
  },

  async me() {
    const store = loadStore();
    const user = currentUserFromToken(store);
    if (!user) fail('Unauthorized', 401);
    return buildProfile(store, user);
  },

  async getPolicies() {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const worker = user?.role === 'ROLE_WORKER' ? store.workers.find((w) => w.userId === user.id) : null;
    return store.policies.map((p) => ({
      ...p,
      enrolled: worker ? store.workerPolicies.some((wp) => wp.workerId === worker.id && wp.policyId === p.id) : false
    }));
  },

  async getPolicyById(id) {
    const list = await this.getPolicies();
    const found = list.find((p) => String(p.id) === String(id));
    if (!found) fail('Insurance policy not found', 404);
    return found;
  },

  async createPolicy(payload) {
    const store = loadStore();
    const code = payload.policyCode.trim().toUpperCase();
    if (store.policies.some((p) => p.policyCode === code)) fail(`Policy code ${code} already exists.`);
    const p = { id: store.nextIds.policy++, ...payload, policyCode: code, active: payload.active !== false, createdAt: nowIso() };
    store.policies.push(p);
    saveStore(store);
    return { ...p, enrolled: false };
  },

  async updatePolicy(id, payload) {
    const store = loadStore();
    const idx = store.policies.findIndex((p) => String(p.id) === String(id));
    if (idx < 0) fail('Policy not found', 404);
    store.policies[idx] = { ...store.policies[idx], ...payload, policyCode: store.policies[idx].policyCode };
    saveStore(store);
    return { ...store.policies[idx], enrolled: false };
  },

  async togglePolicyStatus(id) {
    const store = loadStore();
    const p = store.policies.find((x) => String(x.id) === String(id));
    if (!p) fail('Policy not found', 404);
    p.active = !p.active;
    saveStore(store);
    return p.active;
  },

  async enrollPolicy(id) {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const worker = user ? store.workers.find((w) => w.userId === user.id) : null;
    if (!worker) fail('Login as an ESIC Worker to enroll.', 401);
    const policyId = Number(id);
    if (!store.workerPolicies.some((wp) => wp.workerId === worker.id && wp.policyId === policyId)) {
      store.workerPolicies.push({ workerId: worker.id, policyId });
      saveStore(store);
    }
    return 'Successfully enrolled in policy.';
  },

  async getWorkers({ keyword = '', page = 0, size = 10 } = {}) {
    const store = loadStore();
    const kw = keyword.trim().toLowerCase();
    let list = store.workers.map((w) => buildWorkerSummary(store, w)).sort((a, b) => b.id - a.id);
    if (kw) {
      list = list.filter((w) =>
        [w.fullName, w.esicIpNumber, w.aadhaarNumber, w.employerName, w.email].some((v) =>
          (v || '').toLowerCase().includes(kw)
        )
      );
    }
    return paginate(list, page, size);
  },

  async getWorkerById(id) {
    const store = loadStore();
    const w = store.workers.find((x) => String(x.id) === String(id));
    if (!w) fail('Worker not found', 404);
    const u = store.users.find((x) => x.id === w.userId);
    return buildProfile(store, u);
  },

  async getMyWorkerProfile() {
    return this.me();
  },

  async getOfficers() {
    const store = loadStore();
    return store.users
      .filter((u) => u.role === 'ROLE_OFFICER')
      .map((u) => ({ id: u.id, fullName: u.fullName, email: u.email, phone: u.phone, active: u.active }));
  },

  async registerWorkerByAdmin(payload) {
    const auth = await this.register(payload);
    return this.getWorkerById(auth.workerId);
  },

  async updateWorker(id, payload) {
    const store = loadStore();
    const w = store.workers.find((x) => String(x.id) === String(id));
    if (!w) fail('Worker not found', 404);
    const u = store.users.find((x) => x.id === w.userId);
    if (payload.fullName) u.fullName = payload.fullName.trim();
    if (payload.phone !== undefined) u.phone = payload.phone;
    ['employerName', 'monthlyWage', 'address', 'state', 'district', 'pincode', 'bankName', 'bankAccountNo', 'bankIfsc', 'branchName'].forEach((k) => {
      if (payload[k] !== undefined && payload[k] !== null) w[k] = payload[k];
    });
    saveStore(store);
    return buildWorkerSummary(store, w);
  },

  async toggleWorkerStatus(id) {
    const store = loadStore();
    const w = store.workers.find((x) => String(x.id) === String(id));
    if (!w) fail('Worker not found', 404);
    const u = store.users.find((x) => x.id === w.userId);
    u.active = !u.active;
    saveStore(store);
    return u.active;
  },

  async submitClaim(claimData, files = [], docTypes = []) {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const worker = user ? store.workers.find((w) => w.userId === user.id) : null;
    if (!worker) fail('Worker profile not found', 401);
    const policy = store.policies.find((p) => p.id === Number(claimData.policyId));
    if (!policy) fail('Selected policy not found', 404);

    if (!store.workerPolicies.some((wp) => wp.workerId === worker.id && wp.policyId === policy.id)) {
      store.workerPolicies.push({ workerId: worker.id, policyId: policy.id });
    }

    const id = store.nextIds.claim++;
    const claimNumber = `CLM-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const claim = {
      id,
      claimNumber,
      workerId: worker.id,
      policyId: policy.id,
      claimAmount: Number(claimData.claimAmount),
      approvedAmount: null,
      incidentDate: claimData.incidentDate,
      hospitalOrEmployerName: claimData.hospitalOrEmployerName,
      diagnosisOrReason: claimData.diagnosisOrReason,
      status: 'PENDING',
      assignedOfficerId: null,
      officerRemarks: null,
      additionalDocRequested: null,
      createdAt: nowIso(),
      updatedAt: nowIso()
    };
    store.claims.unshift(claim);

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const dataUrl = await readFileAsDataUrl(f);
      store.documents.push({
        id: store.nextIds.doc++,
        claimId: id,
        documentType: docTypes[i] || 'Medical Certificate',
        originalFileName: f.name,
        fileContentType: f.type || 'application/octet-stream',
        fileSize: f.size,
        verificationStatus: 'PENDING',
        verificationRemarks: null,
        uploadedAt: nowIso(),
        dataUrl
      });
    }

    store.histories.push({
      id: store.nextIds.history++,
      claimId: id,
      fromStatus: 'NEW',
      toStatus: 'PENDING',
      remarks: `Claim submitted online by ${user.fullName}`,
      changedByName: user.fullName,
      createdAt: nowIso()
    });

    addNotification(store, user.id, `Claim Submitted: ${claimNumber}`, `Your claim under ${policy.title} is registered and pending verification.`, 'CLAIM_UPDATE', `/worker/claims/${id}`);
    store.users
      .filter((u) => u.role === 'ROLE_OFFICER')
      .forEach((o) => addNotification(store, o.id, `New Claim Awaiting Review: ${claimNumber}`, `${user.fullName} filed a claim for ₹${claim.claimAmount}.`, 'SYSTEM_INFO', `/officer/claims/${id}`));

    saveStore(store);
    return buildClaimResponse(store, claim);
  },

  async getClaimById(id) {
    const store = loadStore();
    const claim = store.claims.find((c) => String(c.id) === String(id));
    if (!claim) fail('Claim not found', 404);
    return buildClaimResponse(store, claim);
  },

  async getMyClaims({ page = 0, size = 10 } = {}) {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const worker = user ? store.workers.find((w) => w.userId === user.id) : null;
    if (!worker) fail('Unauthorized', 401);
    const list = store.claims
      .filter((c) => c.workerId === worker.id)
      .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))
      .map((c) => buildClaimResponse(store, c));
    return paginate(list, page, size);
  },

  async getOfficerAssignedClaims({ page = 0, size = 10 } = {}) {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const list = store.claims
      .filter((c) => c.assignedOfficerId === user?.id)
      .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))
      .map((c) => buildClaimResponse(store, c));
    return paginate(list, page, size);
  },

  async getAllClaims({ status = '', policyId = '', keyword = '', page = 0, size = 10 } = {}) {
    const store = loadStore();
    const kw = keyword.trim().toLowerCase();
    let list = store.claims
      .slice()
      .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))
      .map((c) => buildClaimResponse(store, c));
    if (status) list = list.filter((c) => c.status === status);
    if (policyId) list = list.filter((c) => String(c.policyId) === String(policyId));
    if (kw) {
      list = list.filter((c) =>
        [c.claimNumber, c.workerName, c.esicIpNumber].some((v) => (v || '').toLowerCase().includes(kw))
      );
    }
    return paginate(list, page, size);
  },

  async updateClaimStatus(id, payload) {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const claim = store.claims.find((c) => String(c.id) === String(id));
    if (!claim) fail('Claim not found', 404);
    const oldStatus = claim.status;
    claim.status = payload.status;
    if (payload.officerRemarks !== undefined) claim.officerRemarks = payload.officerRemarks;
    if (payload.additionalDocRequested !== undefined) claim.additionalDocRequested = payload.additionalDocRequested;
    if (payload.status === 'APPROVED' || payload.status === 'DISBURSED') {
      claim.approvedAmount = payload.approvedAmount ?? claim.claimAmount;
    }
    if (!claim.assignedOfficerId && user?.role === 'ROLE_OFFICER') claim.assignedOfficerId = user.id;
    claim.updatedAt = nowIso();

    store.histories.push({
      id: store.nextIds.history++,
      claimId: claim.id,
      fromStatus: oldStatus,
      toStatus: claim.status,
      remarks: payload.officerRemarks || `Status transitioned from ${oldStatus} to ${claim.status}`,
      changedByName: user?.fullName || 'Officer',
      createdAt: nowIso()
    });

    const worker = store.workers.find((w) => w.id === claim.workerId);
    if (worker) {
      addNotification(store, worker.userId, `Claim ${claim.claimNumber} Updated: ${claim.status}`, payload.officerRemarks || `Your claim status changed to ${claim.status}.`, 'CLAIM_UPDATE', `/worker/claims/${claim.id}`);
    }
    saveStore(store);
    return buildClaimResponse(store, claim);
  },

  async assignClaimOfficer(id, officerId) {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const claim = store.claims.find((c) => String(c.id) === String(id));
    const officer = store.users.find((u) => String(u.id) === String(officerId));
    if (!claim || !officer) fail('Claim or officer not found', 404);
    const oldStatus = claim.status;
    claim.assignedOfficerId = officer.id;
    if (claim.status === 'PENDING') claim.status = 'UNDER_REVIEW';
    claim.updatedAt = nowIso();
    store.histories.push({
      id: store.nextIds.history++,
      claimId: claim.id,
      fromStatus: oldStatus,
      toStatus: claim.status,
      remarks: `Claim assigned to Insurance Officer ${officer.fullName}`,
      changedByName: user?.fullName || 'Admin',
      createdAt: nowIso()
    });
    addNotification(store, officer.id, `Claim Assigned: ${claim.claimNumber}`, `You have been assigned to review claim ${claim.claimNumber}.`, 'SYSTEM_INFO', `/officer/claims/${claim.id}`);
    saveStore(store);
    return buildClaimResponse(store, claim);
  },

  async addClaimRemark(id, remarks) {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const claim = store.claims.find((c) => String(c.id) === String(id));
    if (!claim) fail('Claim not found', 404);
    store.histories.push({
      id: store.nextIds.history++,
      claimId: claim.id,
      fromStatus: claim.status,
      toStatus: claim.status,
      remarks,
      changedByName: user?.fullName || 'User',
      createdAt: nowIso()
    });
    if (user?.role === 'ROLE_OFFICER' || user?.role === 'ROLE_ADMIN') {
      claim.officerRemarks = remarks;
      const worker = store.workers.find((w) => w.id === claim.workerId);
      if (worker) addNotification(store, worker.userId, `New Remark on ${claim.claimNumber}`, `${user.fullName}: ${remarks}`, 'CLAIM_UPDATE', `/worker/claims/${claim.id}`);
    } else if (claim.assignedOfficerId) {
      addNotification(store, claim.assignedOfficerId, `Worker Reply on ${claim.claimNumber}`, `${user?.fullName}: ${remarks}`, 'SYSTEM_INFO', `/officer/claims/${claim.id}`);
    }
    claim.updatedAt = nowIso();
    saveStore(store);
    return buildClaimResponse(store, claim);
  },

  async uploadAdditionalDocument(claimId, file, docType) {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const claim = store.claims.find((c) => String(c.id) === String(claimId));
    if (!claim) fail('Claim not found', 404);
    const dataUrl = await readFileAsDataUrl(file);
    store.documents.push({
      id: store.nextIds.doc++,
      claimId: claim.id,
      documentType: docType || 'Supplementary Document',
      originalFileName: file.name,
      fileContentType: file.type || 'application/octet-stream',
      fileSize: file.size,
      verificationStatus: 'PENDING',
      verificationRemarks: null,
      uploadedAt: nowIso(),
      dataUrl
    });
    if (claim.status === 'DOCS_REQUIRED') {
      claim.status = 'UNDER_REVIEW';
      store.histories.push({
        id: store.nextIds.history++,
        claimId: claim.id,
        fromStatus: 'DOCS_REQUIRED',
        toStatus: 'UNDER_REVIEW',
        remarks: `Worker uploaded requested supplementary document: ${file.name}`,
        changedByName: user?.fullName || 'Worker',
        createdAt: nowIso()
      });
    }
    saveStore(store);
    return 'Document uploaded successfully.';
  },

  async verifyDocument(docId, status, remarks = '') {
    const store = loadStore();
    const doc = store.documents.find((d) => String(d.id) === String(docId));
    if (!doc) fail('Document not found', 404);
    doc.verificationStatus = status;
    doc.verificationRemarks = remarks;
    saveStore(store);
    return `Document verification status updated to ${status}`;
  },

  async getNotifications() {
    const store = loadStore();
    const user = currentUserFromToken(store);
    if (!user) return [];
    return store.notifications.filter((n) => n.userId === user.id);
  },

  async getUnreadCount() {
    const list = await this.getNotifications();
    return { unreadCount: list.filter((n) => !n.read).length };
  },

  async markNotificationRead(id) {
    const store = loadStore();
    const n = store.notifications.find((x) => String(x.id) === String(id));
    if (n) {
      n.read = true;
      saveStore(store);
    }
    return 'Notification marked as read.';
  },

  async markAllNotificationsRead() {
    const store = loadStore();
    const user = currentUserFromToken(store);
    store.notifications.forEach((n) => {
      if (user && n.userId === user.id) n.read = true;
    });
    saveStore(store);
    return 'All notifications marked as read.';
  },

  async getWorkerDashboard() {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const worker = user ? store.workers.find((w) => w.userId === user.id) : null;
    if (!worker) fail('Unauthorized', 401);
    const claims = store.claims.filter((c) => c.workerId === worker.id).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
    const activeStatuses = ['PENDING', 'UNDER_REVIEW', 'DOCS_VERIFIED', 'DOCS_REQUIRED'];
    return {
      totalPolicies: store.workerPolicies.filter((wp) => wp.workerId === worker.id).length,
      activeClaims: claims.filter((c) => activeStatuses.includes(c.status)).length,
      approvedClaims: claims.filter((c) => c.status === 'APPROVED' || c.status === 'DISBURSED').length,
      pendingClaims: claims.filter((c) => c.status === 'PENDING').length,
      totalClaimedAmount: claims.reduce((s, c) => s + Number(c.claimAmount || 0), 0),
      totalDisbursedAmount: claims
        .filter((c) => c.status === 'APPROVED' || c.status === 'DISBURSED')
        .reduce((s, c) => s + Number(c.approvedAmount ?? c.claimAmount ?? 0), 0),
      recentClaims: claims.slice(0, 5).map((c) => buildClaimResponse(store, c))
    };
  },

  async getAdminDashboard() {
    const store = loadStore();
    const claims = store.claims;
    const approved = claims.filter((c) => c.status === 'APPROVED').length;
    const disbursed = claims.filter((c) => c.status === 'DISBURSED').length;
    const rejected = claims.filter((c) => c.status === 'REJECTED').length;
    const decided = approved + disbursed + rejected;
    return {
      totalWorkers: store.workers.length,
      totalPolicies: store.policies.length,
      totalClaims: claims.length,
      pendingClaims: claims.filter((c) => c.status === 'PENDING').length,
      underReviewClaims: claims.filter((c) => ['UNDER_REVIEW', 'DOCS_VERIFIED', 'DOCS_REQUIRED'].includes(c.status)).length,
      approvedClaims: approved,
      rejectedClaims: rejected,
      disbursedClaims: disbursed,
      totalClaimedAmount: claims.reduce((s, c) => s + Number(c.claimAmount || 0), 0),
      totalDisbursedAmount: claims
        .filter((c) => c.status === 'APPROVED' || c.status === 'DISBURSED')
        .reduce((s, c) => s + Number(c.approvedAmount ?? c.claimAmount ?? 0), 0),
      approvalRate: decided > 0 ? Math.round(((approved + disbursed) / decided) * 1000) / 10 : 0,
      recentClaims: claims.slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)).slice(0, 6).map((c) => buildClaimResponse(store, c)),
      recentWorkers: store.workers.slice().sort((a, b) => b.id - a.id).slice(0, 5).map((w) => buildWorkerSummary(store, w))
    };
  },

  async getOfficerDashboard() {
    const store = loadStore();
    const user = currentUserFromToken(store);
    const assigned = store.claims.filter((c) => c.assignedOfficerId === user?.id).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
    return {
      assignedClaims: assigned.length,
      pendingVerification: assigned.filter((c) => c.status === 'UNDER_REVIEW' || c.status === 'PENDING').length,
      docsRequired: assigned.filter((c) => c.status === 'DOCS_REQUIRED').length,
      approvedByMe: assigned.filter((c) => c.status === 'APPROVED' || c.status === 'DISBURSED').length,
      priorityClaims: assigned.slice(0, 6).map((c) => buildClaimResponse(store, c))
    };
  },

  async getAnalytics() {
    const store = loadStore();
    const allClaims = store.claims;
    const total = allClaims.length || 1;
    const statuses = ['PENDING', 'UNDER_REVIEW', 'DOCS_VERIFIED', 'DOCS_REQUIRED', 'APPROVED', 'REJECTED', 'DISBURSED'];
    const statusBreakdown = statuses.map((s) => {
      const count = allClaims.filter((c) => c.status === s).length;
      return { status: s, count, percentage: allClaims.length ? Math.round((count / total) * 1000) / 10 : 0 };
    });
    const policyDistribution = store.policies.map((p) => {
      const matched = allClaims.filter((c) => c.policyId === p.id);
      return {
        policyTitle: p.title,
        category: p.category,
        claimCount: matched.length,
        totalAmount: matched.reduce((s, c) => s + Number(c.claimAmount || 0), 0)
      };
    });

    const decided = allClaims.filter((c) => ['APPROVED', 'DISBURSED', 'REJECTED'].includes(c.status));
    const approvedCount = allClaims.filter((c) => c.status === 'APPROVED' || c.status === 'DISBURSED').length;
    const avgDays = decided.length
      ? Math.round(
          (decided.reduce((s, c) => s + Math.max(0.1, (new Date(c.updatedAt) - new Date(c.createdAt)) / 86400000), 0) /
            decided.length) *
            10
        ) / 10
      : 0;

    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      const mClaims = allClaims.filter((c) => (c.createdAt || '').startsWith(key));
      months.push({
        month: label,
        submitted: mClaims.length,
        approved: mClaims.filter((c) => c.status === 'APPROVED' || c.status === 'DISBURSED').length,
        rejected: mClaims.filter((c) => c.status === 'REJECTED').length,
        disbursedAmount: mClaims
          .filter((c) => c.status === 'APPROVED' || c.status === 'DISBURSED')
          .reduce((s, c) => s + Number(c.approvedAmount ?? c.claimAmount ?? 0), 0)
      });
    }

    return {
      totalClaims: allClaims.length,
      totalClaimAmount: allClaims.reduce((s, c) => s + Number(c.claimAmount || 0), 0),
      totalDisbursedAmount: allClaims
        .filter((c) => c.status === 'APPROVED' || c.status === 'DISBURSED')
        .reduce((s, c) => s + Number(c.approvedAmount ?? c.claimAmount ?? 0), 0),
      averageTurnaroundDays: avgDays,
      claimApprovalRate: decided.length ? Math.round((approvedCount / decided.length) * 1000) / 10 : 0,
      monthlyTrends: months,
      policyDistribution,
      statusBreakdown
    };
  }
};
