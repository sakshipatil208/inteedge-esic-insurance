import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { RouterProvider, useRouter } from './context/RouterContext';

import PublicLayout from './components/PublicLayout';
import DashboardLayout from './components/DashboardLayout';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PoliciesPage from './pages/PoliciesPage';
import WorkerDashboardPage from './pages/WorkerDashboardPage';
import WorkerProfilePage from './pages/WorkerProfilePage';
import ClaimSubmitPage from './pages/ClaimSubmitPage';
import ClaimTrackingPage from './pages/ClaimTrackingPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import WorkerManagementPage from './pages/WorkerManagementPage';
import PolicyManagementPage from './pages/PolicyManagementPage';
import ClaimManagementPage from './pages/ClaimManagementPage';
import ReportsPage from './pages/ReportsPage';
import OfficerDashboardPage from './pages/OfficerDashboardPage';

function AccessDenied({ message = 'You do not have permission to view this page.' }) {
  const { navigate } = useRouter();
  return (
    <div className="card empty-state" style={{ maxWidth: 520, margin: '40px auto' }}>
      <h4 style={{ fontSize: 20 }}>Access Restricted</h4>
      <p style={{ marginBottom: 18 }}>{message}</p>
      <button className="btn btn-primary btn-sm" onClick={() => navigate('/')}>
        Return Home
      </button>
    </div>
  );
}

function RequireAuth({ allowedRoles, title, children }) {
  const { user, loading } = useAuth();
  const { navigate } = useRouter();

  if (loading) {
    return (
      <div className="loading-box" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
        <span>Verifying session...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <PublicLayout>
        <div className="card empty-state" style={{ maxWidth: 460, margin: '80px auto' }}>
          <h4 style={{ fontSize: 20 }}>Sign In Required</h4>
          <p style={{ marginBottom: 18 }}>Please log in to access this InteEdge portal module.</p>
          <button className="btn btn-primary" onClick={() => navigate('/login')}>
            Go to Login
          </button>
        </div>
      </PublicLayout>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <DashboardLayout title="Access Denied">
        <AccessDenied />
      </DashboardLayout>
    );
  }

  return <DashboardLayout title={title}>{children}</DashboardLayout>;
}

function AppRoutes() {
  const { path } = useRouter();
  const { user } = useAuth();

  // Public Home / Auth
  if (path === '/') {
    return (
      <PublicLayout>
        <HomePage />
      </PublicLayout>
    );
  }
  if (path === '/login') {
    return (
      <PublicLayout>
        <LoginPage />
      </PublicLayout>
    );
  }
  if (path === '/register') {
    return (
      <PublicLayout>
        <RegisterPage />
      </PublicLayout>
    );
  }

  // Policies listing & detail (uses DashboardLayout if signed in, PublicLayout if guest)
  if (path === '/policies' || /^\/policies\/\d+$/.test(path)) {
    const match = path.match(/^\/policies\/(\d+)$/);
    const policyId = match ? match[1] : null;
    const content = <PoliciesPage policyId={policyId} />;
    if (user) {
      return (
        <DashboardLayout title={policyId ? 'Policy Details' : 'Insurance Policies'}>
          {content}
        </DashboardLayout>
      );
    }
    return (
      <PublicLayout>
        <div className="section" style={{ paddingTop: 36, paddingBottom: 56 }}>
          {content}
        </div>
      </PublicLayout>
    );
  }

  // Worker Routes
  if (path === '/worker/dashboard') {
    return (
      <RequireAuth allowedRoles={['ROLE_WORKER']} title="Worker Dashboard">
        <WorkerDashboardPage />
      </RequireAuth>
    );
  }
  if (path === '/worker/profile') {
    return (
      <RequireAuth allowedRoles={['ROLE_WORKER']} title="Worker Profile">
        <WorkerProfilePage />
      </RequireAuth>
    );
  }
  if (path === '/worker/claims/new') {
    return (
      <RequireAuth allowedRoles={['ROLE_WORKER']} title="Submit Insurance Claim">
        <ClaimSubmitPage />
      </RequireAuth>
    );
  }
  if (path === '/worker/claims') {
    return (
      <RequireAuth allowedRoles={['ROLE_WORKER']} title="My Claims & Tracking">
        <ClaimTrackingPage />
      </RequireAuth>
    );
  }

  // Claim Detail & Timeline Route (shared across Worker, Officer, Admin)
  const claimMatch = path.match(/^\/(?:worker|officer|admin)\/claims\/(\d+)$/);
  if (claimMatch) {
    return (
      <RequireAuth allowedRoles={['ROLE_WORKER', 'ROLE_OFFICER', 'ROLE_ADMIN']} title="Claim Tracking & Review">
        <ClaimTrackingPage claimId={claimMatch[1]} />
      </RequireAuth>
    );
  }

  // Officer Routes
  if (path === '/officer/dashboard') {
    return (
      <RequireAuth allowedRoles={['ROLE_OFFICER', 'ROLE_ADMIN']} title="Insurance Officer Dashboard">
        <OfficerDashboardPage />
      </RequireAuth>
    );
  }
  if (path === '/officer/claims') {
    return (
      <RequireAuth allowedRoles={['ROLE_OFFICER', 'ROLE_ADMIN']} title="Assigned Claims Queue">
        <ClaimManagementPage assignedOnly />
      </RequireAuth>
    );
  }

  // Admin Routes
  if (path === '/admin/dashboard') {
    return (
      <RequireAuth allowedRoles={['ROLE_ADMIN']} title="Admin Dashboard">
        <AdminDashboardPage />
      </RequireAuth>
    );
  }
  if (path === '/admin/workers') {
    return (
      <RequireAuth allowedRoles={['ROLE_ADMIN', 'ROLE_OFFICER']} title="Worker Management">
        <WorkerManagementPage />
      </RequireAuth>
    );
  }
  if (path === '/admin/policies') {
    return (
      <RequireAuth allowedRoles={['ROLE_ADMIN']} title="Policy Management">
        <PolicyManagementPage />
      </RequireAuth>
    );
  }
  if (path === '/admin/claims') {
    return (
      <RequireAuth allowedRoles={['ROLE_ADMIN', 'ROLE_OFFICER']} title="Claim Management">
        <ClaimManagementPage />
      </RequireAuth>
    );
  }
  if (path === '/admin/reports') {
    return (
      <RequireAuth allowedRoles={['ROLE_ADMIN', 'ROLE_OFFICER']} title="Reports & Analytics">
        <ReportsPage />
      </RequireAuth>
    );
  }

  // Fallback Home
  return (
    <PublicLayout>
      <HomePage />
    </PublicLayout>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </RouterProvider>
  );
}
