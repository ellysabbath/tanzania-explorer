import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function DashboardRouter() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case 'guide': return <Navigate to="/dashboard/guide" replace />;
    case 'host': return <Navigate to="/dashboard/host" replace />;
    case 'admin': return <Navigate to="/admin" replace />;
    default: return <Navigate to="/dashboard/tourist" replace />;
  }
}