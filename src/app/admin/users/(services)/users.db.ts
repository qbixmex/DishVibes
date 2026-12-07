import { USER_ROLES, type USER_ROLES_TYPE } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';

export const USERS_PER_PAGE = 8;

const DEFAULT_LATENCY_MS = 150;

/**
 * Simulates the network latency of a real database until Prisma is wired in.
 */
export const simulateDbLatency = (
  ms: number = DEFAULT_LATENCY_MS,
): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const seedUsers = (): User[] => [
  {
    id: 'usr_0001',
    name: 'Avery Johnson',
    username: 'avery.johnson',
    email: 'avery.johnson@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.ADMIN],
    isActive: true,
    createdAt: new Date('2025-01-12T09:30:00.000Z'),
    updatedAt: new Date('2025-11-02T14:10:00.000Z'),
  },
  {
    id: 'usr_0002',
    name: 'Mia Thompson',
    username: 'mia.thompson',
    email: 'mia.thompson@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-02-03T11:15:00.000Z'),
    updatedAt: new Date('2025-10-18T08:45:00.000Z'),
  },
  {
    id: 'usr_0003',
    name: 'Noah Williams',
    username: 'noah.williams',
    email: 'noah.williams@dishvibes.com',
    emailVerified: false,
    imageUrl:
      'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-02-21T16:40:00.000Z'),
    updatedAt: new Date('2025-09-27T19:20:00.000Z'),
  },
  {
    id: 'usr_0004',
    name: 'Sofia Martinez',
    username: 'sofia.martinez',
    email: 'sofia.martinez@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.ADMIN, USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-03-08T10:05:00.000Z'),
    updatedAt: new Date('2025-11-11T12:35:00.000Z'),
  },
  {
    id: 'usr_0005',
    name: 'Liam Anderson',
    username: 'liam.anderson',
    email: 'liam.anderson@dishvibes.com',
    emailVerified: false,
    imageUrl: null,
    roles: [USER_ROLES.USER],
    isActive: false,
    createdAt: new Date('2025-03-19T13:50:00.000Z'),
    updatedAt: new Date('2025-08-04T07:30:00.000Z'),
  },
  {
    id: 'usr_0006',
    name: 'Isabella Clark',
    username: 'isabella.clark',
    email: 'isabella.clark@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-04-02T18:25:00.000Z'),
    updatedAt: new Date('2025-10-30T09:15:00.000Z'),
  },
  {
    id: 'usr_0007',
    name: 'Ethan Brown',
    username: 'ethan.brown',
    email: 'ethan.brown@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.USER],
    isActive: false,
    createdAt: new Date('2025-04-16T08:10:00.000Z'),
    updatedAt: new Date('2025-07-22T17:55:00.000Z'),
  },
  {
    id: 'usr_0008',
    name: 'Charlotte Davis',
    username: 'charlotte.davis',
    email: 'charlotte.davis@dishvibes.com',
    emailVerified: false,
    imageUrl: null,
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-05-01T12:00:00.000Z'),
    updatedAt: new Date('2025-09-12T15:40:00.000Z'),
  },
  {
    id: 'usr_0009',
    name: 'James Wilson',
    username: 'james.wilson',
    email: 'james.wilson@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-05-14T14:35:00.000Z'),
    updatedAt: new Date('2025-10-02T11:05:00.000Z'),
  },
  {
    id: 'usr_0010',
    name: 'Amelia Moore',
    username: 'amelia.moore',
    email: 'amelia.moore@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-06-03T09:20:00.000Z'),
    updatedAt: new Date('2025-11-01T16:30:00.000Z'),
  },
  {
    id: 'usr_0011',
    name: 'Benjamin Taylor',
    username: 'benjamin.taylor',
    email: 'benjamin.taylor@dishvibes.com',
    emailVerified: false,
    imageUrl:
      'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-06-18T17:45:00.000Z'),
    updatedAt: new Date('2025-09-05T10:10:00.000Z'),
  },
  {
    id: 'usr_0012',
    name: 'Harper Lee',
    username: 'harper.lee',
    email: 'harper.lee@dishvibes.com',
    emailVerified: true,
    imageUrl: null,
    roles: [USER_ROLES.USER],
    isActive: false,
    createdAt: new Date('2025-07-04T11:30:00.000Z'),
    updatedAt: new Date('2025-08-16T13:25:00.000Z'),
  },
  {
    id: 'usr_0013',
    name: 'Lucas Walker',
    username: 'lucas.walker',
    email: 'lucas.walker@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-07-19T08:55:00.000Z'),
    updatedAt: new Date('2025-10-22T18:00:00.000Z'),
  },
  {
    id: 'usr_0014',
    name: 'Evelyn Hall',
    username: 'evelyn.hall',
    email: 'evelyn.hall@dishvibes.com',
    emailVerified: false,
    imageUrl:
      'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-08-07T15:10:00.000Z'),
    updatedAt: new Date('2025-11-08T09:45:00.000Z'),
  },
  {
    id: 'usr_0015',
    name: 'Henry Young',
    username: 'henry.young',
    email: 'henry.young@dishvibes.com',
    emailVerified: true,
    imageUrl: null,
    roles: [USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-08-25T10:40:00.000Z'),
    updatedAt: new Date('2025-10-14T12:20:00.000Z'),
  },
  {
    id: 'usr_0016',
    name: 'Abigail King',
    username: 'abigail.king',
    email: 'abigail.king@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1499327/pexels-photo-1499327.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.ADMIN],
    isActive: true,
    createdAt: new Date('2025-09-09T13:15:00.000Z'),
    updatedAt: new Date('2025-11-15T17:50:00.000Z'),
  },
];

type UsersDb = Readonly<{ users: User[] }>;

const globalWithUsersDb = globalThis as typeof globalThis & {
  __dishVibesUsersDb?: UsersDb;
};

const getDb = (): UsersDb => {
  if (!globalWithUsersDb.__dishVibesUsersDb) {
    globalWithUsersDb.__dishVibesUsersDb = { users: seedUsers() };
  }

  return globalWithUsersDb.__dishVibesUsersDb;
};

export const resetUsersDb = (): void => {
  globalWithUsersDb.__dishVibesUsersDb = { users: seedUsers() };
};

const cloneUser = (user: User): User => ({
  ...user,
  roles: [...user.roles],
});

export type UsersQuery = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number;
}>;

export type UsersPageResult = Readonly<{
  users: User[];
  currentPage: number;
  totalPages: number;
}>;

export const findUsers = async ({
  searchTerm = '',
  page = 1,
  take = USERS_PER_PAGE,
}: UsersQuery = {}): Promise<UsersPageResult> => {
  await simulateDbLatency();

  const term = searchTerm.trim().toLowerCase();

  const filtered = getDb().users.filter((user) => {
    if (!term) return true;

    return [user.name, user.username, user.email].some((value) =>
      value?.toLowerCase().includes(term),
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / take));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * take;

  return {
    users: filtered.slice(start, start + take).map(cloneUser),
    currentPage,
    totalPages,
  };
};

export const findUserById = async (id: string): Promise<User | null> => {
  await simulateDbLatency();

  const user = getDb().users.find((candidate) => candidate.id === id);

  return user ? cloneUser(user) : null;
};

export const emailExists = (email: string, excludeId?: string): boolean => {
  const normalized = email.trim().toLowerCase();

  return getDb().users.some(
    (user) =>
      user.id !== excludeId && user.email.toLowerCase() === normalized,
  );
};

export type CreateUserRecord = Readonly<{
  name: string;
  username: string;
  email: string;
  imageUrl: string | null;
  roles: USER_ROLES_TYPE[];
  isActive: boolean;
}>;

export const insertUser = async (data: CreateUserRecord): Promise<User> => {
  await simulateDbLatency();

  const now = new Date();

  const user: User = {
    id: crypto.randomUUID(),
    name: data.name,
    username: data.username,
    email: data.email,
    emailVerified: false,
    imageUrl: data.imageUrl,
    roles: [...data.roles],
    isActive: data.isActive,
    createdAt: now,
    updatedAt: now,
  };

  getDb().users.unshift(user);

  return cloneUser(user);
};

export type UpdateUserRecord = Partial<CreateUserRecord>;

export const updateUserRecord = async (
  id: string,
  data: UpdateUserRecord,
): Promise<User | null> => {
  await simulateDbLatency();

  const db = getDb();
  const index = db.users.findIndex((user) => user.id === id);

  if (index === -1) return null;

  const current = db.users[index];

  const updated: User = {
    ...current,
    ...data,
    roles: data.roles ? [...data.roles] : current.roles,
    updatedAt: new Date(),
  };

  db.users[index] = updated;

  return cloneUser(updated);
};

export const removeUser = async (id: string): Promise<boolean> => {
  await simulateDbLatency();

  const db = getDb();
  const index = db.users.findIndex((user) => user.id === id);

  if (index === -1) return false;

  db.users.splice(index, 1);

  return true;
};
