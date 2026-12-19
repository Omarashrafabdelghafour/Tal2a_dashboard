import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "../pages/auth/authStore";
import { ROUTES } from "./routePaths";

export const ProtectedRoute = () => {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <Outlet />;
};
