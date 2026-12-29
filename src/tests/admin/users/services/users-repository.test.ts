const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    user: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
    },
    account: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {
  emailExists,
  findUserById,
  findUsers,
  insertUser,
  removeUser,
  updateUserRecord,
  USERS_PER_PAGE,
} from '@/app/admin/users/(services)/users.repository';
import { USER_ROLES } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';

const dbUser = {
  id: 'usr_0001',
  name: 'Avery Johnson',
  username: 'avery.johnson',
  email: 'avery.johnson@dishvibes.com',
  emailVerified: true,
  imageUrl: null,
  roles: [USER_ROLES.ADMIN],
  isActive: true,
  createdAt: new Date('2025-01-12T09:30:00.000Z'),
  updatedAt: new Date('2025-11-02T14:10:00.000Z'),
} satisfies User;

const selectedUser = expect.objectContaining({
  id: true,
  name: true,
  username: true,
  email: true,
  emailVerified: true,
  imageUrl: true,
  roles: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
});

describe('Tests on the Prisma users repository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(
      async (callback: (tx: typeof mockPrisma) => Promise<unknown>) =>
        callback(mockPrisma),
    );
  });

  test('Should return the first page of users ordered by creation date', async () => {
    mockPrisma.user.count.mockResolvedValue(16);
    mockPrisma.user.findMany.mockResolvedValue([dbUser]);

    const result = await findUsers();

    expect(mockPrisma.user.count).toHaveBeenCalledWith({ where: {} });
    expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
      where: {},
      select: selectedUser,
      orderBy: { createdAt: 'desc' },
      skip: 0,
      take: USERS_PER_PAGE,
    });
    expect(result.users).toEqual([dbUser]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(2);
    expect(result.total).toBe(16);
  });

  test('Should return every user without paginating when take is all', async () => {
    mockPrisma.user.findMany.mockResolvedValue([dbUser]);

    const result = await findUsers({ take: 'all' });

    expect(mockPrisma.user.count).not.toHaveBeenCalled();
    expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
      where: {},
      select: selectedUser,
      orderBy: { createdAt: 'desc' },
    });
    expect(result.users).toEqual([dbUser]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(1);
    expect(result.total).toBe(1);
  });

  test('Should clamp the requested page to the last page', async () => {
    mockPrisma.user.count.mockResolvedValue(16);
    mockPrisma.user.findMany.mockResolvedValue([dbUser]);

    const result = await findUsers({ page: 99 });

    expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 8 }),
    );
    expect(result.currentPage).toBe(2);
  });

  test('Should search by name, username and email case-insensitively', async () => {
    mockPrisma.user.count.mockResolvedValue(1);
    mockPrisma.user.findMany.mockResolvedValue([dbUser]);

    const result = await findUsers({ searchTerm: '  MIA  ' });

    const where = {
      OR: [
        { name: { contains: 'MIA', mode: 'insensitive' } },
        { username: { contains: 'MIA', mode: 'insensitive' } },
        { email: { contains: 'MIA', mode: 'insensitive' } },
      ],
    };

    expect(mockPrisma.user.count).toHaveBeenCalledWith({ where });
    expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where }),
    );
    expect(result.users).toEqual([dbUser]);
  });

  test('Should return an empty page when nothing matches', async () => {
    mockPrisma.user.count.mockResolvedValue(0);
    mockPrisma.user.findMany.mockResolvedValue([]);

    const result = await findUsers({ searchTerm: 'does-not-exist' });

    expect(result.users).toEqual([]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(1);
  });

  test('Should find a user by id', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(dbUser);

    const user = await findUserById(dbUser.id);

    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: dbUser.id },
      select: selectedUser,
    });
    expect(user).toEqual(dbUser);
  });

  test('Should return null when the user does not exist', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    expect(await findUserById('missing')).toBeNull();
  });

  test('Should detect duplicate emails excluding the current user', async () => {
    mockPrisma.user.findFirst.mockResolvedValue({ id: dbUser.id });

    expect(await emailExists('  AVERY.JOHNSON@dishvibes.com ')).toBe(true);
    expect(await emailExists(dbUser.email, dbUser.id)).toBe(true);

    expect(mockPrisma.user.findFirst).toHaveBeenNthCalledWith(1, {
      where: {
        email: {
          equals: 'avery.johnson@dishvibes.com',
          mode: 'insensitive',
        },
      },
      select: { id: true },
    });
    expect(mockPrisma.user.findFirst).toHaveBeenNthCalledWith(2, {
      where: {
        email: {
          equals: 'avery.johnson@dishvibes.com',
          mode: 'insensitive',
        },
        id: { not: dbUser.id },
      },
      select: { id: true },
    });
  });

  test('Should return false when the email does not exist', async () => {
    mockPrisma.user.findFirst.mockResolvedValue(null);

    expect(await emailExists('missing@dishvibes.com')).toBe(false);
  });

  test('Should insert a user with a normalized email', async () => {
    mockPrisma.user.create.mockResolvedValue(dbUser);

    const user = await insertUser({
      name: 'Avery Johnson',
      username: 'avery.johnson',
      email: '  AVERY.JOHNSON@dishvibes.com ',
      imageUrl: '',
      passwordHash: 'scrypt:salt:hash',
      roles: [USER_ROLES.ADMIN],
      isActive: true,
    });

    expect(mockPrisma.user.create).toHaveBeenCalledWith({
      data: {
        name: 'Avery Johnson',
        username: 'avery.johnson',
        email: 'avery.johnson@dishvibes.com',
        imageUrl: null,
        roles: [USER_ROLES.ADMIN],
        isActive: true,
      },
      select: selectedUser,
    });
    expect(mockPrisma.account.create).toHaveBeenCalledWith({
      data: {
        id: `cred_${dbUser.id}`,
        accountId: dbUser.id,
        providerId: 'credential',
        userId: dbUser.id,
        password: 'scrypt:salt:hash',
      },
    });
    expect(user).toEqual(dbUser);
  });

  test('Should update a user and normalize its email', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: dbUser.id });
    mockPrisma.user.update.mockResolvedValue(dbUser);

    const user = await updateUserRecord(dbUser.id, {
      email: '  AVERY.JOHNSON@dishvibes.com ',
      imageUrl: '',
      isActive: false,
    });

    expect(mockPrisma.user.update).toHaveBeenCalledWith({
      where: { id: dbUser.id },
      data: {
        email: 'avery.johnson@dishvibes.com',
        imageUrl: null,
        isActive: false,
      },
      select: selectedUser,
    });
    expect(user).toEqual(dbUser);
  });

  test('Should return null when updating a missing user', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    const user = await updateUserRecord('missing', { name: 'Nobody' });

    expect(user).toBeNull();
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  test('Should remove a user', async () => {
    mockPrisma.user.deleteMany.mockResolvedValue({ count: 1 });

    expect(await removeUser(dbUser.id)).toBe(true);

    mockPrisma.user.deleteMany.mockResolvedValue({ count: 0 });

    expect(await removeUser('missing')).toBe(false);
  });
});
