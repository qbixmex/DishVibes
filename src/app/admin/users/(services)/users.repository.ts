import type { Prisma } from '@/generated/prisma/client';
import type { USER_ROLES_TYPE } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';
import { prisma } from '@/lib/prisma';

export const USERS_PER_PAGE = 8;

const userSelect = {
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
} satisfies Prisma.UserSelect;

type SelectedUser = Prisma.UserGetPayload<{ select: typeof userSelect }>;

const toUser = (user: SelectedUser): User => ({
  ...user,
  roles: [...user.roles] as USER_ROLES_TYPE[],
});

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export type UsersQuery = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number | 'all';
}>;

export type UsersPageResult = Readonly<{
  users: User[];
  currentPage: number;
  totalPages: number;
  total: number;
}>;

export const findUsers = async ({
  searchTerm = '',
  page = 1,
  take = USERS_PER_PAGE,
}: UsersQuery = {}): Promise<UsersPageResult> => {
  const term = searchTerm.trim();

  const where: Prisma.UserWhereInput = term
    ? {
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
          { username: { contains: term, mode: 'insensitive' } },
          { email: { contains: term, mode: 'insensitive' } },
        ],
      }
    : {};

  let total = 0;
  let totalPages = 1;
  let currentPage = 1;

  if (take !== 'all') {
    total = await prisma.user.count({ where });
    totalPages = Math.max(1, Math.ceil(total / take));
    currentPage = Math.min(Math.max(page, 1), totalPages);
  }

  const users = await prisma.user.findMany({
    where,
    select: userSelect,
    orderBy: { createdAt: 'desc' },
    ...(take === 'all' ? {} : { skip: (currentPage - 1) * take, take }),
  });

  if (take === 'all') {
    total = users.length;
  }

  return {
    users: users.map(toUser),
    currentPage,
    totalPages,
    total,
  };
};

export const findUserById = async (id: string): Promise<User | null> => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });

  return user ? toUser(user) : null;
};

export const emailExists = async (
  email: string,
  excludeId?: string,
): Promise<boolean> => {
  const user = await prisma.user.findFirst({
    where: {
      email: { equals: normalizeEmail(email), mode: 'insensitive' },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  return user !== null;
};

export type CreateUserRecord = Readonly<{
  name: string;
  username: string;
  email: string;
  imageUrl: string | null;
  passwordHash: string;
  roles: USER_ROLES_TYPE[];
  isActive: boolean;
}>;

export type UpdateUserRecord = Partial<
  Omit<CreateUserRecord, 'passwordHash'>
> &
  Readonly<{
    passwordHash?: string;
  }>;

export const insertUser = async (data: CreateUserRecord): Promise<User> => {
  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name: data.name,
        username: data.username,
        email: normalizeEmail(data.email),
        imageUrl: data.imageUrl || null,
        roles: data.roles,
        isActive: data.isActive,
      },
      select: userSelect,
    });

    await tx.account.create({
      data: {
        id: `cred_${created.id}`,
        accountId: created.id,
        providerId: 'credential',
        userId: created.id,
        password: data.passwordHash,
      },
    });

    return created;
  });

  return toUser(user);
};

export const updateUserRecord = async (
  id: string,
  data: UpdateUserRecord,
): Promise<User | null> => {
  const existing = await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) return null;

  const { passwordHash, ...changes } = data;

  const user = await prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id },
      data: {
        ...changes,
        ...(changes.email !== undefined
          ? { email: normalizeEmail(changes.email) }
          : {}),
        ...(changes.imageUrl !== undefined
          ? { imageUrl: changes.imageUrl || null }
          : {}),
      },
      select: userSelect,
    });

    if (passwordHash) {
      const account = await tx.account.findFirst({
        where: { userId: id, providerId: 'credential' },
        select: { id: true },
      });

      if (account) {
        await tx.account.update({
          where: { id: account.id },
          data: { password: passwordHash },
        });
      } else {
        await tx.account.create({
          data: {
            id: `cred_${id}`,
            accountId: id,
            providerId: 'credential',
            userId: id,
            password: passwordHash,
          },
        });
      }
    }

    return updated;
  });

  return toUser(user);
};

export const removeUser = async (id: string): Promise<boolean> => {
  const { count } = await prisma.user.deleteMany({ where: { id } });

  return count > 0;
};
