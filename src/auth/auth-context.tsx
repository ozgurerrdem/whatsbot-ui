import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import api, { STORAGE_TOKEN_KEY, STORAGE_USER_KEY } from "../services/api";
import { useNavigate } from "react-router-dom";

export type User = {
  id: number;
  username: string;
  tenantKey: string;
  firstName?: string | null;
  lastName?: string | null;
  roles: string[];
};

type LoginResponse = {
  token: string;
  user: User;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  authReady: boolean; // ← ÖNEMLİ: guard'lar buna bakacak
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();

  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_TOKEN_KEY)
  );
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    try {
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });
  const [authReady, setAuthReady] = useState<boolean>(false);

  const isAuthenticated = useMemo(() => Boolean(token), [token]);

  useEffect(() => {
    // Token yoksa hazırız (anonim durum net)
    if (!token) {
      setAuthReady(true);
      return;
    }
    // Token varsa /auth/me ile kullanıcıyı tazele
    api
      .get<User>("/auth/me")
      .then(({ data }) => {
        setUser(data);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data));
      })
      .catch(() => {
        // 401/403 ise interceptor logout/redirect yapıyor olmalı
      })
      .finally(() => setAuthReady(true)); // ← Hazır bayrağını burada işaretle
  }, [token]);

  const login = async (username: string, password: string) => {
    const { data } = await api.post<LoginResponse>("/auth/login", { username, password });
    localStorage.setItem(STORAGE_TOKEN_KEY, data.token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setAuthReady(true); // login başarılıysa zaten hazırız
    navigate("/", { replace: true });
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setUser(null);
    setAuthReady(true);
    navigate("/login", { replace: true });
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, authReady, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
