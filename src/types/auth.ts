export interface User {
  id: number;
  username: string;
  tenantKey: string;
  firstName?: string | null;
  lastName?: string | null;
  roles: string[];
}

export interface LoginResponse {
  token: string;
  user: User;
}
