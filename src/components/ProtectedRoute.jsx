import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../services/roleUtils';
import Spinner from './Spinner';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, isInitializing, role, mustChangePassword } = useAuth();
  const location = useLocation();
  const normalizedRole = String(role || '').trim().toLowerCase();
  const normalizedAllowedRoles = (allowedRoles || []).map((allowedRole) =>
    String(allowedRole).trim().toLowerCase()
  );

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Spinner text="Preparing your session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }

  if (!mustChangePassword && location.pathname === '/change-password') {
    return <Navigate to={getDashboardPath(normalizedRole)} replace />;
  }

  if (isAuthenticated && !normalizedRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Spinner text="Loading your role..." />
      </div>
    );
  }

  if (normalizedAllowedRoles.length && !normalizedAllowedRoles.includes(normalizedRole)) {
    return <Navigate to={getDashboardPath(normalizedRole)} replace />;
  }

  return children;
};

export default ProtectedRoute;
