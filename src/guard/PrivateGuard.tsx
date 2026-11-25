import { Navigate, Outlet } from "react-router-dom";
import { isTokenValid } from "../utils";
import { useAuth } from "../core/auth/context/useAuth";

export const PrivateGuard = () => {
  const { accessToken: contextAccessToken, refreshToken: contextRefreshToken } = useAuth();
  const accessToken = localStorage.getItem("accessToken") ?? contextAccessToken;
  const refreshToken = localStorage.getItem("refreshToken") ?? contextRefreshToken;

  if (!accessToken && !refreshToken) {
    return <Navigate to="/login" replace />;
  }

  if (accessToken && !isTokenValid(accessToken) && !refreshToken) {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}