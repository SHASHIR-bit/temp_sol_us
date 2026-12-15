import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/common/DashboardLayout';

// Public pages
import Login from './pages/public/Login';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';

// Employee pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeTimesheet from './pages/employee/EmployeeTimesheet';
import EmployeeProfile from './pages/employee/EmployeeProfile';
import ChangePassword from './pages/employee/ChangePassword';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEmployees from './pages/admin/AdminEmployees';
import AdminTimesheets from './pages/admin/AdminTimesheets';
import AdminReports from './pages/admin/AdminReports';
import AdminHolidays from './pages/admin/AdminHolidays';
import AdminCareers from './pages/admin/AdminCareers';
import AdminSettings from './pages/admin/AdminSettings';
import AdminPlatformSettings from './pages/admin/AdminPlatformSettings';
import AdminInbox from './pages/admin/AdminInbox';

function App() {
  const routerBase = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

  return (
    <AuthProvider>
      <BrowserRouter basename={routerBase}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Employee Routes */}
          <Route path="/employee" element={
            <ProtectedRoute role="employee"><DashboardLayout /></ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<EmployeeDashboard />} />
            <Route path="timesheet" element={<EmployeeTimesheet />} />
            <Route path="profile" element={<EmployeeProfile />} />
            <Route path="change-password" element={<ChangePassword />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute role="admin"><DashboardLayout /></ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="employees" element={<AdminEmployees />} />
            <Route path="timesheets" element={<AdminTimesheets />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="holidays" element={<AdminHolidays />} />
            <Route path="careers" element={<AdminCareers />} />
            <Route path="inbox" element={<AdminInbox />} />
            <Route path="platform-settings" element={<AdminPlatformSettings />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </AuthProvider>
  );
}

export default App;
