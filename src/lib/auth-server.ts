import 'server-only';

import { cache } from 'react';
import { headers } from 'next/headers';
import { io } from 'next/cache';
import { auth } from '@/lib/auth';

export const getServerSession = cache(async () => {
  await io();

  return auth.api.getSession({
    headers: await headers(),
  });
});

export const hasRole = (
  roles: readonly string[] | null | undefined,
  role: string,
): boolean => Array.isArray(roles) && roles.includes(role);

export const isAdminUser = (
  roles: readonly string[] | null | undefined,
): boolean => hasRole(roles, 'admin');

export const getActiveServerSession = async () => {
  const session = await getServerSession();

  if (!session?.user.isActive) return null;

  return session;
};
