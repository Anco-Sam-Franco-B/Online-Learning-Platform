import { Navigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

export default function RoleGuard({ children, roles }) {
  const user = useAuthStore((s) => s.user);

  if (!user) return <Navigate to="/login" replace />;

  const hasAccess = roles.some((role) => user.roles?.includes(role));
  if (!hasAccess) {
    return <Navigate to="/" replace />;
  }

  return children;
}
