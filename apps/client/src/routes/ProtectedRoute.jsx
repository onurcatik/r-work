import { Navigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";

export function ProtectedRoute({
  children,
  allowedRoles,
  redirectTo = "/login"
}) {
  const { user, isReady } = useAuth();

  if (!isReady) {
    return <div className="card">Loading session...</div>;
  }

  if (!user) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}
