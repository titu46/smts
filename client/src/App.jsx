import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';

// Common & Landing
import LandingPage from './pages/LandingPage';

// Police Pages
import PoliceLogin from './pages/PoliceLogin';
import PoliceLayout from './components/police/PoliceLayout';
import PoliceDashboard from './pages/PoliceDashboard';
import PoliceAlerts from './pages/PoliceAlerts';
import PoliceStolenReports from './pages/PoliceStolenReports';
import PoliceShops from './pages/PoliceShops';
import PoliceSearchCenter from './pages/PoliceSearchCenter';
import PoliceAuditLogs from './pages/PoliceAuditLogs';
import PoliceSettings from './pages/PoliceSettings';

// Shop Pages
import ShopLogin from './pages/ShopLogin';
import ShopChangePassword from './pages/ShopChangePassword';
import ShopLayout from './components/shop/ShopLayout';
import ShopDashboard from './pages/ShopDashboard';
import ShopNewEntry from './pages/ShopNewEntry';
import ShopEntries from './pages/ShopEntries';
import ShopEmployees from './pages/ShopEmployees';

// Protected Route Guard for Police
function PoliceProtectedRoute({ children }) {
  const { user, loading, isPolice } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Authenticating police session...
      </div>
    );
  }
  if (!user || !isPolice) {
    return <Navigate to="/police/login" replace />;
  }
  return children;
}

// Protected Route Guard for Shop
function ShopProtectedRoute({ children }) {
  const { user, loading, isShop } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Authenticating shop session...
      </div>
    );
  }
  if (!user || !isShop) {
    return <Navigate to="/shop/login" replace />;
  }
  if (user.mustChangePassword && window.location.pathname !== '/shop/change-password') {
    return <Navigate to="/shop/change-password" replace />;
  }
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#0f172a',
                  color: '#fff',
                  border: '1px solid #334155',
                  fontSize: '12px'
                }
              }}
            />
            <Routes>
              {/* Public Landing */}
              <Route path="/" element={<LandingPage />} />

              {/* Police Portal Routes */}
              <Route path="/police/login" element={<PoliceLogin />} />
              <Route
                path="/police"
                element={
                  <PoliceProtectedRoute>
                    <PoliceLayout />
                  </PoliceProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/police/dashboard" replace />} />
                <Route path="dashboard" element={<PoliceDashboard />} />
                <Route path="alerts" element={<PoliceAlerts />} />
                <Route path="stolen-reports" element={<PoliceStolenReports />} />
                <Route path="shops" element={<PoliceShops />} />
                <Route path="search" element={<PoliceSearchCenter />} />
                <Route path="audit-logs" element={<PoliceAuditLogs />} />
                <Route path="settings" element={<PoliceSettings />} />
              </Route>

              {/* Shop Portal Routes */}
              <Route path="/shop/login" element={<ShopLogin />} />
              <Route
                path="/shop/change-password"
                element={
                  <ShopProtectedRoute>
                    <ShopChangePassword />
                  </ShopProtectedRoute>
                }
              />
              <Route
                path="/shop"
                element={
                  <ShopProtectedRoute>
                    <ShopLayout />
                  </ShopProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/shop/dashboard" replace />} />
                <Route path="dashboard" element={<ShopDashboard />} />
                <Route path="entries" element={<ShopEntries />} />
                <Route path="entries/new" element={<ShopNewEntry />} />
                <Route path="employees" element={<ShopEmployees />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
