export interface MailSummary {
  id: string;
  fullName: string;
  email: string;
  isRead: boolean;
  createdAt: Date;
}

export interface MailDetails extends MailSummary {
  phone: string;
  message: string;
  readAt: Date | null;
}
