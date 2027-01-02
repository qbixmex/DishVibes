const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    contactMessage: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      updateMany: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {
  findMailById,
  findMails,
  MAILS_PER_PAGE,
  removeMail,
  updateMailReadState,
} from '@/app/admin/mails/(services)/mails.repository';
import { mailDetailsMock, mailsMock } from '../mocks/mails.mock';

describe('Tests on the Prisma mails repository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should return the first page of mails, newest first', async () => {
    mockPrisma.contactMessage.count.mockResolvedValue(2);
    mockPrisma.contactMessage.findMany.mockResolvedValue(mailsMock);

    const result = await findMails();

    expect(mockPrisma.contactMessage.count).toHaveBeenCalledWith({
      where: {},
    });
    expect(mockPrisma.contactMessage.findMany).toHaveBeenCalledWith({
      where: {},
      select: {
        id: true,
        fullName: true,
        email: true,
        isRead: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: 0,
      take: MAILS_PER_PAGE,
    });
    expect(result).toEqual({
      mails: mailsMock,
      currentPage: 1,
      totalPages: 1,
      total: 2,
    });
  });

  test('Should search by sender name, email, phone or message and paginate', async () => {
    mockPrisma.contactMessage.count.mockResolvedValue(30);
    mockPrisma.contactMessage.findMany.mockResolvedValue(mailsMock);

    const result = await findMails({
      searchTerm: ' jane ',
      page: 2,
      take: 10,
    });

    expect(mockPrisma.contactMessage.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { fullName: { contains: 'jane', mode: 'insensitive' } },
            { email: { contains: 'jane', mode: 'insensitive' } },
            { phone: { contains: 'jane', mode: 'insensitive' } },
            { message: { contains: 'jane', mode: 'insensitive' } },
          ],
        },
        skip: 10,
        take: 10,
      }),
    );
    expect(result.currentPage).toBe(2);
    expect(result.totalPages).toBe(3);
    expect(result.total).toBe(30);
  });

  test('Should return every mail when take is all', async () => {
    mockPrisma.contactMessage.findMany.mockResolvedValue(mailsMock);

    const result = await findMails({ take: 'all' });

    expect(mockPrisma.contactMessage.count).not.toHaveBeenCalled();
    expect(mockPrisma.contactMessage.findMany).toHaveBeenCalledWith(
      expect.not.objectContaining({ skip: expect.anything() }),
    );
    expect(result.total).toBe(2);
    expect(result.totalPages).toBe(1);
  });

  test('Should return a mail by id with its details', async () => {
    mockPrisma.contactMessage.findUnique.mockResolvedValue(mailDetailsMock);

    const mail = await findMailById('mail_test_0001');

    expect(mockPrisma.contactMessage.findUnique).toHaveBeenCalledWith({
      where: { id: 'mail_test_0001' },
      select: {
        id: true,
        fullName: true,
        email: true,
        isRead: true,
        createdAt: true,
        phone: true,
        message: true,
        readAt: true,
      },
    });
    expect(mail).toEqual(mailDetailsMock);
  });

  test('Should return null when the mail does not exist', async () => {
    mockPrisma.contactMessage.findUnique.mockResolvedValue(null);

    const mail = await findMailById('missing');

    expect(mail).toBeNull();
  });

  test('Should mark a mail as read and set the read timestamp', async () => {
    mockPrisma.contactMessage.updateMany.mockResolvedValue({ count: 1 });

    const updated = await updateMailReadState('mail_test_0001', true);

    expect(updated).toBe(true);
    expect(mockPrisma.contactMessage.updateMany).toHaveBeenCalledWith({
      where: { id: 'mail_test_0001' },
      data: { isRead: true, readAt: expect.any(Date) },
    });
  });

  test('Should mark a mail as unread and clear the read timestamp', async () => {
    mockPrisma.contactMessage.updateMany.mockResolvedValue({ count: 1 });

    const updated = await updateMailReadState('mail_test_0001', false);

    expect(updated).toBe(true);
    expect(mockPrisma.contactMessage.updateMany).toHaveBeenCalledWith({
      where: { id: 'mail_test_0001' },
      data: { isRead: false, readAt: null },
    });
  });

  test('Should return false when updating a missing mail', async () => {
    mockPrisma.contactMessage.updateMany.mockResolvedValue({ count: 0 });

    await expect(updateMailReadState('missing', true)).resolves.toBe(false);
  });

  test('Should remove a mail', async () => {
    mockPrisma.contactMessage.deleteMany.mockResolvedValue({ count: 1 });

    await expect(removeMail('mail_test_0001')).resolves.toBe(true);
    expect(mockPrisma.contactMessage.deleteMany).toHaveBeenCalledWith({
      where: { id: 'mail_test_0001' },
    });
  });

  test('Should return false when removing a missing mail', async () => {
    mockPrisma.contactMessage.deleteMany.mockResolvedValue({ count: 0 });

    await expect(removeMail('missing')).resolves.toBe(false);
  });
});
