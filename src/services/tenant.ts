import type { Tenant } from "../types/tenant";
import api from "./api";

export async function fetchTenants(): Promise<Tenant[]> {
  const { data } = await api.get("/tenants");
  return data;
}

export async function createTenant(payload: {
  tenantCode: string;
  name: string;
  whatsappBusinessApiPhoneId?: string;
  metaAppId?: string;
  metaToken?: string;
}): Promise<Tenant> {
  const { data } = await api.post("/tenants", payload);
  return data;
}

export async function updateTenant(id: string, payload: Partial<{
  tenantCode: string;
  name: string;
  whatsappBusinessApiPhoneId?: string;
  metaAppId?: string;
  metaToken?: string;
}>): Promise<Tenant> {
  const { data } = await api.put(`/tenants/${id}`, payload);
  return data;
}


export async function deleteTenant(id: string): Promise<void> {
  await api.delete(`/tenants/${id}`);
}
