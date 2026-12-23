// FinRecon AI
import React, { lazy, Suspense, useState } from 'react';
import { BrowserRouter as Router, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login from './pages/Login';
import { AuthProvider, useAuth } from './context/AuthContext';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Reconciliation = lazy(() => import('./pages/Reconciliation'));
const Exceptions = lazy(() => import('./pages/Exceptions'));
const AIInsights = lazy(() => import('./pages/AIInsights'));
const Assistant = lazy(() => import('./pages/Assistant'));
const Profile = lazy(() => import('./pages/Profile'));

function ProtectedApplication() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="auth-loading" role="status">Checking your session...</div>;
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <Header onOpenMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 px-4 sm:px-8 lg:px-10 py-8 max-w-7xl w-full mx-auto">
          <Suspense fallback={<div className="workspace-loading" role="status">Loading workspace...</div>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedApplication />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="reconciliation" element={<Reconciliation />} />
              <Route path="exceptions" element={<Exceptions />} />
              <Route path="ai-insights" element={<AIInsights />} />
              <Route path="ai-assistant" element={<Assistant />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
