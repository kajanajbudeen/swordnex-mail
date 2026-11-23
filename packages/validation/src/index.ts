/**
 * SWORDNEX MAIL — DOMAIN AND INPUT VALIDATION
 * SwordNex Technologies Private Limited
 */

export const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
export const DOMAIN_REGEX = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
export const LOCAL_PART_REGEX = /^[a-zA-Z0-9._%+-]{1,64}$/;

export interface IValidationResult {
  isValid: boolean;
  errors: string[];
}

export function validateEmail(email: string): IValidationResult {
  const errors: string[] = [];
  if (!email || typeof email !== 'string') {
    errors.push('Email is required');
  } else {
    const trimmed = email.trim().toLowerCase();
    if (trimmed.length > 254) {
      errors.push('Email address exceeds 254 characters maximum');
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      errors.push('Invalid email format');
    }
  }
  return { isValid: errors.length === 0, errors };
}

export function validateDomainName(domain: string): IValidationResult {
  const errors: string[] = [];
  if (!domain || typeof domain !== 'string') {
    errors.push('Domain name is required');
  } else {
    const trimmed = domain.trim().toLowerCase();
    if (trimmed.length > 253) {
      errors.push('Domain name exceeds 253 characters maximum');
    }
    if (!DOMAIN_REGEX.test(trimmed)) {
      errors.push('Invalid domain name format (e.g., example.com)');
    }
  }
  return { isValid: errors.length === 0, errors };
}

export function validateMailboxLocalPart(localPart: string): IValidationResult {
  const errors: string[] = [];
  if (!localPart || typeof localPart !== 'string') {
    errors.push('Mailbox name is required');
  } else {
    const trimmed = localPart.trim().toLowerCase();
    if (trimmed.length < 1 || trimmed.length > 64) {
      errors.push('Mailbox local part must be between 1 and 64 characters');
    }
    if (!LOCAL_PART_REGEX.test(trimmed)) {
      errors.push('Mailbox local part contains invalid characters');
    }
  }
  return { isValid: errors.length === 0, errors };
}

export function validatePasswordStrength(password: string): IValidationResult {
  const errors: string[] = [];
  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
    return { isValid: false, errors };
  }
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  return { isValid: errors.length === 0, errors };
}
