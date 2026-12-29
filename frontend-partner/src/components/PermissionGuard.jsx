import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const PermissionGuard = ({ children, permission }) => {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Superadmin has absolute bypass permission
  if (user.role === 'superadmin') {
    return children;
  }

  // Admin can do everything except system settings
  if (user.role === 'admin') {
    if (permission === 'settings:view') {
      return <Navigate to="/console" replace />;
    }
    return children;
  }

  // Employees are checked dynamically
  if (user.role === 'employee' && user.permissions && user.permissions.includes(permission)) {
    return children;
  }

  return <Navigate to="/console" replace />;
};

export default PermissionGuard;
