import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";

export const STORAGE_TOKEN_KEY = "auth_token";
export const STORAGE_USER_KEY  = "auth_user";

const base = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");

const api = axios.create({
  baseURL: `${base}/api`,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const tenantId = import.meta.env.VITE_TENANT_ID as string;
  if (tenantId) {
    if (config.headers instanceof AxiosHeaders) {
      config.headers.set("X-Tenant-ID", tenantId);
    } else {
      (config.headers ??= {} as any)["X-Tenant-ID"] = tenantId;
    }
  }

  const token = localStorage.getItem(STORAGE_TOKEN_KEY);
  if (token) {
    if (config.headers instanceof AxiosHeaders) {
      config.headers.set("Authorization", `Bearer ${token}`);
    } else {
      (config.headers ??= {} as any)["Authorization"] = `Bearer ${token}`;
    }
  }

  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const status = err?.response?.status;
    if (status === 401 || status === 403) {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_USER_KEY);
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
export const setApiBaseUrl = (url: string) => { api.defaults.baseURL = url; };
