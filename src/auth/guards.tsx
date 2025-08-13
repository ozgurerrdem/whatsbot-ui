import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./auth-context";

export const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return <div style={{ padding: 24 }}>Yükleniyor…</div>; // veya spinner
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
};

export const RequireAdmin: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, isAuthenticated, authReady } = useAuth();

  if (!authReady) {
    return <div style={{ padding: 24 }}>Yükleniyor…</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // ROLE_ADMIN formatı da çalışsın
  const isAdmin = (user?.roles ?? []).some(r => r.includes("ADMIN"));
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};
