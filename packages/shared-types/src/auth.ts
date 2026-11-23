export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  TENANT_ADMIN = 'tenant_admin',
  MAILBOX_USER = 'mailbox_user',
  BILLING_MANAGER = 'billing_manager',
}

export interface IUser {
  id: string;
  tenantId: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  status: string;
  isSuperAdmin: boolean;
  mfaEnabled: boolean;
  locale: string;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IJwtPayload {
  sub: string;            // user id
  email: string;
  tenantId: string;
  roles: string[];
  isSuperAdmin: boolean;
  sessionId: string;
  iat?: number;
  exp?: number;
}

export interface ILoginRequest {
  email: string;
  password: string;
  mfaCode?: string;
  clientType?: string;
  deviceName?: string;
}

export interface ILoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    fullName: string;
    tenantId: string;
    roles: string[];
    isSuperAdmin: boolean;
    mfaEnabled: boolean;
  };
}

export interface ITwoFactorSetupResponse {
  secret: string;
  qrCodeDataUrl: string;
  recoveryCodes: string[];
}
