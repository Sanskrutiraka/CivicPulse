import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import CitizenDashboard from './pages/CitizenDashboard';
import SubmitComplaint from './pages/SubmitComplaint';
import GrievanceDetail from './pages/GrievanceDetail';
import OfficerDashboard from './pages/OfficerDashboard';
import ReviewQueue from './pages/ReviewQueue';
import AdminPanel from './pages/AdminPanel';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import LandingPage from './pages/LandingPage';

function PrivateRoute({ children, roles }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

export default function App() {
  const { isAuthenticated, user } = useAuth();

  const getHomeRedirect = () => {
    if (!isAuthenticated) return '/landing';
    switch (user?.role) {
      case 'CITIZEN': return '/dashboard';
      case 'OFFICER': return '/officer';
      case 'ADMIN': return '/admin';
      default: return '/dashboard';
    }
  };

  return (
    <Routes>
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to={getHomeRedirect()} /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={getHomeRedirect()} /> : <Register />} />

      <Route element={<Layout />}>
        {/* Citizen routes */}
        <Route path="/dashboard" element={<PrivateRoute roles={['CITIZEN']}><CitizenDashboard /></PrivateRoute>} />
        <Route path="/submit" element={<PrivateRoute roles={['CITIZEN']}><SubmitComplaint /></PrivateRoute>} />
        <Route path="/grievance/:id" element={<PrivateRoute><GrievanceDetail /></PrivateRoute>} />

        {/* Officer routes */}
        <Route path="/officer" element={<PrivateRoute roles={['OFFICER', 'ADMIN']}><OfficerDashboard /></PrivateRoute>} />
        <Route path="/review-queue" element={<PrivateRoute roles={['OFFICER', 'ADMIN']}><ReviewQueue /></PrivateRoute>} />

        {/* Admin routes */}
        <Route path="/admin" element={<PrivateRoute roles={['ADMIN']}><AdminPanel /></PrivateRoute>} />
        <Route path="/analytics" element={<PrivateRoute roles={['OFFICER', 'ADMIN']}><AnalyticsDashboard /></PrivateRoute>} />
      </Route>

      <Route path="/" element={<Navigate to={getHomeRedirect()} />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
