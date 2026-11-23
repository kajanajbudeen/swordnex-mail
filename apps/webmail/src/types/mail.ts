export type FolderType =
  | 'inbox'
  | 'sent'
  | 'drafts'
  | 'archive'
  | 'spam'
  | 'trash'
  | 'starred'
  | 'important';

export interface EmailAttachment {
  id: string;
  filename: string;
  sizeBytes: number;
  contentType: string;
  downloadUrl?: string;
}

export interface EmailMessage {
  id: string;
  folder: FolderType;
  fromName: string;
  fromAddress: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  preview: string;
  bodyHtml: string;
  bodyText: string;
  date: string;
  isRead: boolean;
  isStarred: boolean;
  isImportant?: boolean;
  labels?: string[];
  attachments?: EmailAttachment[];
  securityStatus?: {
    spfPass: boolean;
    dkimPass: boolean;
    dmarcPass: boolean;
    tlsVersion: string;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  tenantId: string;
  roles: string[];
  storageUsedBytes: number;
  storageQuotaBytes: number;
}

export interface UserSettings {
  displayName: string;
  signatureHtml: string;
  autoReplyEnabled: boolean;
  autoReplySubject: string;
  autoReplyBody: string;
  autoReplyStartDate?: string;
  autoReplyEndDate?: string;
}
