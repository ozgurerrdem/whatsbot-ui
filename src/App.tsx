// src/App.tsx
import { Routes, Route, Navigate } from "react-router-dom";
import { RequireAuth, RequireAdmin } from "./auth/guards";
import AppLayout from "./components/app-layout";
import Home from "./pages/home";
import TenantsPage from "./pages/tenant/tenants";
import Login from "./pages/auth/login";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout>
              <Home />
            </AppLayout>
          </RequireAuth>
        }
      />

      <Route
        path="/tenants"
        element={
          <RequireAuth>
            <RequireAdmin>
              <AppLayout>
                <TenantsPage />
              </AppLayout>
            </RequireAdmin>
          </RequireAuth>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
