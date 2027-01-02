import type {
  MailDetails,
  MailSummary,
} from '@/shared/interfaces/mail.interface';

export const mailsMock: MailSummary[] = [
  {
    id: 'mail_test_0001',
    fullName: 'Jane Doe',
    email: 'jane.doe@example.com',
    isRead: false,
    createdAt: new Date('2027-01-01T12:00:00.000Z'),
  },
  {
    id: 'mail_test_0002',
    fullName: 'John Smith',
    email: 'john.smith@example.com',
    isRead: true,
    createdAt: new Date('2026-12-31T12:00:00.000Z'),
  },
];

export const mailDetailsMock: MailDetails = {
  ...mailsMock[0],
  phone: '+1 232-555-1232',
  message: 'I would like to know more about your menu.',
  readAt: null,
};
