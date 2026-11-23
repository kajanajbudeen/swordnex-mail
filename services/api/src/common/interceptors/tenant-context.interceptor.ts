/**
 * SWORDNEX MAIL — TENANT CONTEXT INTERCEPTOR
 * SwordNex Technologies Private Limited
 * 
 * Enforces strict multi-tenant isolation:
 * 1. Extracts authenticated user from JWT payload.
 * 2. Compares requested tenant ID with user's verified tenant membership.
 * 3. Injects tenantId into request context and blocks spoofing attempts.
 */

export interface IAuthenticatedUser {
  id: string;
  email: string;
  tenantId: string;
  roles: string[];
  isSuperAdmin: boolean;
}

export interface ITenantContext {
  tenantId: string;
  isSuperAdmin: boolean;
  user: IAuthenticatedUser;
}

export class TenantSecurityViolationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TenantSecurityViolationError';
  }
}

export function resolveTenantContext(
  user: IAuthenticatedUser | undefined,
  requestedTenantId?: string
): ITenantContext {
  if (!user) {
    throw new TenantSecurityViolationError('Unauthenticated request: user context missing');
  }

  // Super Admin can access any tenant if explicitly requested
  if (user.isSuperAdmin) {
    return {
      tenantId: requestedTenantId || user.tenantId,
      isSuperAdmin: true,
      user,
    };
  }

  // Regular tenant users/admins are strictly locked to their assigned tenantId
  if (requestedTenantId && requestedTenantId !== user.tenantId) {
    throw new TenantSecurityViolationError(
      `Cross-tenant access denied: User belonging to tenant [${user.tenantId}] cannot access tenant [${requestedTenantId}]`
    );
  }

  return {
    tenantId: user.tenantId,
    isSuperAdmin: false,
    user,
  };
}
