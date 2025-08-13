export interface Tenant {
  id: string;
  tenantCode: string;
  name: string;
  whatsappBusinessApiPhoneId?: string;
  metaAppId?: string;
  metaToken?: string;
}