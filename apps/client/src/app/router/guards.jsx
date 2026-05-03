import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoadingState } from "@/shared/ui/index.js";
import { useAuthStore } from "@/state/auth-store.js";

function RedirectToLogin() {
  const location = useLocation();

  return (
    <Navigate
      replace
      to="/auth/login"
      state={{ from: `${location.pathname}${location.search}` }}
    />
  );
}

export function AuthenticatedGuard() {
  const isReady = useAuthStore((state) => state.isReady);
  const user = useAuthStore((state) => state.session?.user);

  if (!isReady) {
    return <LoadingState message="Preparing your workspace..." />;
  }

  if (!user) {
    return <RedirectToLogin />;
  }

  return <Outlet />;
}

export function PublicOnlyGuard() {
  const isReady = useAuthStore((state) => state.isReady);
  const user = useAuthStore((state) => state.session?.user);

  if (!isReady) {
    return <LoadingState message="Checking your session..." />;
  }

  if (user) {
    return <Navigate replace to="/app/dashboard" />;
  }

  return <Outlet />;
}

export function RoleGuard({ allowedRoles }) {
  const user = useAuthStore((state) => state.session?.user);

  if (!user) {
    return <RedirectToLogin />;
  }

  return <Outlet />;
}

export function AdminGuard() {
  const user = useAuthStore((state) => state.session?.user);

  if (!user) {
    return <RedirectToLogin />;
  }

  return <Outlet />;
}
