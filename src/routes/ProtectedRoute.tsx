import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "../pages/auth/authStore";
import { ROUTES } from "./routePaths";

export const ProtectedRoute = () => {
  const isAuthenticated = useAuthStore.getState().accessToken !== null;

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <Outlet />;
};
