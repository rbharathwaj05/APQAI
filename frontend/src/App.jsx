import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import PatientLayout from './layouts/PatientLayout';
import StaffLayout from './layouts/StaffLayout';

// Shared
import ProtectedRoute from './components/ProtectedRoute';

// Patient pages
import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import QueryNew from './pages/QueryNew';
import QueryList from './pages/QueryList';
import QueryDetail from './pages/QueryDetail';
import AppointmentNew from './pages/AppointmentNew';
import AppointmentList from './pages/AppointmentList';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import AiChat from './pages/patient/AiChat';

// Staff pages
import StaffLogin from './pages/auth/StaffLogin';
import StaffQueryInbox from './pages/StaffQueryInbox';
import StaffQueryDetail from './pages/StaffQueryDetail';
import StaffAppointments from './pages/StaffAppointments';
import AdminAnalytics from './pages/AdminAnalytics';

/** Root redirect — logged-in users go to their home, else landing */
function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/" replace />;
  if (user.role === 'patient') return <Navigate to="/dashboard" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/staff/queries" replace />;
}

const STAFF_ROLES = ['receptionist', 'doctor', 'admin'];
const PATIENT_ROLES = ['patient'];

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <Routes>
          {/* ── Public ── */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/staff/login" element={<StaffLogin />} />
          <Route path="/redirect" element={<RootRedirect />} />

          {/* ── Patient (protected) ── */}
          <Route
            element={
              <ProtectedRoute roles={PATIENT_ROLES}>
                <PatientLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/chat" element={<AiChat />} />
            <Route path="/queries" element={<QueryList />} />
            <Route path="/queries/new" element={<QueryNew />} />
            <Route path="/queries/:queryId" element={<QueryDetail />} />
            <Route path="/appointments" element={<AppointmentList />} />
            <Route path="/appointments/new" element={<AppointmentNew />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* ── Staff (protected, all staff roles) ── */}
          <Route
            element={
              <ProtectedRoute roles={STAFF_ROLES}>
                <StaffLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/staff/queries" element={<StaffQueryInbox />} />
            <Route path="/staff/queries/:queryId" element={<StaffQueryDetail />} />
            <Route path="/staff/appointments" element={<StaffAppointments />} />
          </Route>

          {/* ── Admin only ── */}
          <Route
            element={
              <ProtectedRoute roles={['admin']}>
                <StaffLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<AdminAnalytics />} />
          </Route>

          {/* ── 404 ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
