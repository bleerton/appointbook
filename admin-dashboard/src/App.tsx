import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { initializeCsrfToken } from '@/api/client';
import { FeatureFlagProvider } from '@/contexts/FeatureFlagContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { OwnerLayout } from '@/layouts/OwnerLayout';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { AppointmentsPage } from '@/pages/AppointmentsPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { ClientsPage } from '@/pages/ClientsPage';
import { ServicesPage } from '@/pages/ServicesPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { StaffPage } from '@/pages/StaffPage';
// Owner pages
import { OwnerDashboardPage } from '@/pages/owner/OwnerDashboardPage';
import { BusinessesPage } from '@/pages/owner/BusinessesPage';
import { BusinessFormPage } from '@/pages/owner/BusinessFormPage';

// Public booking pages
import { BookingPage } from '@/pages/booking/BookingPage';
import { ConfirmationPage } from '@/pages/booking/ConfirmationPage';
import { MyAppointmentsPage } from '@/pages/booking/MyAppointmentsPage';

import type { User } from '@/types';

function RoleGuard({ allowedRoles, children }: { allowedRoles: string[]; children: React.ReactNode }) {
  const { user } = useAuthStore();
  const role = (user as User)?.role;
  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function App() {
  const { checkAuth, isAuthenticated, isLoading, isOwner } = useAuthStore();

  useEffect(() => {
    // Initialize CSRF token and check authentication
    initializeCsrfToken();
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Booking Routes - no auth required */}
      <Route path="/book/:businessSlug" element={<BookingPage />} />
      <Route path="/book/:businessSlug/confirmation/:appointmentId" element={<ConfirmationPage />} />
      <Route path="/book/:businessSlug/my-appointments" element={<MyAppointmentsPage />} />

      {/* Unified Login */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={isOwner ? '/owner/dashboard' : '/'} replace />
          ) : (
            <LoginPage />
          )
        }
      />

      {/* Legacy owner login redirect */}
      <Route path="/owner/login" element={<Navigate to="/login" replace />} />

      {/* Owner Routes */}
      <Route
        element={
          isAuthenticated && isOwner ? (
            <OwnerLayout />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
        <Route path="/owner/businesses" element={<BusinessesPage />} />
        <Route path="/owner/businesses/new" element={<BusinessFormPage />} />
        <Route path="/owner/businesses/:id" element={<BusinessFormPage />} />
      </Route>

      {/* Business User Routes */}
      <Route
        element={
          isAuthenticated && !isOwner ? (
            <FeatureFlagProvider>
              <DashboardLayout />
            </FeatureFlagProvider>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/services" element={<RoleGuard allowedRoles={['ADMIN', 'RECEPTIONIST']}><ServicesPage /></RoleGuard>} />
        <Route path="/staff" element={<RoleGuard allowedRoles={['ADMIN']}><StaffPage /></RoleGuard>} />
        <Route path="/settings" element={<RoleGuard allowedRoles={['ADMIN', 'RECEPTIONIST']}><SettingsPage /></RoleGuard>} />
      </Route>

      {/* Catch-all redirect */}
      <Route
        path="*"
        element={
          <Navigate to={isAuthenticated ? (isOwner ? '/owner/dashboard' : '/') : '/login'} replace />
        }
      />
    </Routes>
  );
}

export default App;
