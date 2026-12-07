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

  const total = await prisma.user.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / take));
  const currentPage = Math.min(Math.max(page, 1), totalPages);

  const users = await prisma.user.findMany({
    where,
    select: userSelect,
    orderBy: { createdAt: 'desc' },
    skip: (currentPage - 1) * take,
    take,
  });

  return {
    users: users.map(toUser),
    currentPage,
    totalPages,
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
  const user = await prisma.user.create({
    data: {
      name: data.name,
      username: data.username,
      email: normalizeEmail(data.email),
      imageUrl: data.imageUrl || null,
      passwordHash: data.passwordHash,
      roles: data.roles,
      isActive: data.isActive,
    },
    select: userSelect,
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

  const user = await prisma.user.update({
    where: { id },
    data: {
      ...data,
      ...(data.email !== undefined ? { email: normalizeEmail(data.email) } : {}),
      ...(data.imageUrl !== undefined
        ? { imageUrl: data.imageUrl || null }
        : {}),
    },
    select: userSelect,
  });

  return toUser(user);
};

export const removeUser = async (id: string): Promise<boolean> => {
  const { count } = await prisma.user.deleteMany({ where: { id } });

  return count > 0;
};
