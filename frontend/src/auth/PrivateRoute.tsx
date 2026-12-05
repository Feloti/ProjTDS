import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

interface PrivateRouteProps {
  roles?: string[];
  children: ReactNode;
}

export function PrivateRoute({ roles, children }: PrivateRouteProps) {
  const { token, hasPermission } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (roles && roles.length > 0 && !roles.some((role) => hasPermission(role))) {
    return <Navigate to="/forbidden" replace />;
  }

  return <>{children}</>;
}



