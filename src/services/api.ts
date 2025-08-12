import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL as string,
});

// Her isteğe tenant header'ı ekle
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const tenantId = import.meta.env.VITE_TENANT_ID as string;

  if (tenantId) {
    if (config.headers instanceof AxiosHeaders) {
      config.headers.set("X-Tenant-ID", tenantId);
    } else {
      // AxiosHeaders değilse (tip fallback)
      (config.headers ??= {} as any)["X-Tenant-ID"] = tenantId;
    }
  }
  return config;
});

export default api;

// İstersen runtime'da baseURL değiştirmek için:
export const setApiBaseUrl = (url: string) => {
  api.defaults.baseURL = url;
};
