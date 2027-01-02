import 'server-only';

import { cache } from 'react';
import { headers } from 'next/headers';
import { io } from 'next/cache';
import { auth } from '@/lib/auth';

/**
 * Reads the Better Auth session for the current request.
 *
 * Server-only. The lookup is wrapped in React `cache` and calls `io()` first,
 * so it is deduplicated within a single render pass while still being treated
 * as a dynamic boundary by the Next.js cache. Returns `null` when there is no
 * session; it does not check whether the user is active.
 *
 * @returns The Better Auth session, or `null` when the visitor is not signed in.
 *
 * @example
 * const session = await getServerSession();
 *
 * if (!session) {
 *   return { ok: false, message: 'You must be signed in' };
 * }
 */
export const getServerSession = cache(async () => {
  await io();

  return auth.api.getSession({
    headers: await headers(),
  });
});

/**
 * Checks whether a role list contains the given role.
 *
 * Tolerates `null`/`undefined` role lists, which is what an unauthenticated
 * user or a partial session yields, and returns `false` in that case.
 *
 * @param roles - Roles attached to the session user.
 * @param role - Role to look for, for example `'admin'`.
 * @returns `true` when the role list is an array containing the role.
 *
 * @example
 * hasRole(session.user.roles, 'admin'); // true | false
 */
export const hasRole = (
  roles: readonly string[] | null | undefined,
  role: string,
): boolean => Array.isArray(roles) && roles.includes(role);

/**
 * Checks whether a role list grants admin access.
 *
 * Thin wrapper around `hasRole` for the `'admin'` role; it accepts `null` and
 * `undefined` so it can be called directly with `session.user.roles`.
 *
 * @param roles - Roles attached to the session user.
 * @returns `true` when the user has the `'admin'` role.
 *
 * @example
 * if (!isAdminUser(session.user.roles)) {
 *   return { ok: false, message: 'You do not have permission' };
 * }
 */
export const isAdminUser = (
  roles: readonly string[] | null | undefined,
): boolean => hasRole(roles, 'admin');

/**
 * Returns the current session only when it exists and the user is active.
 *
 * Used as the auth guard in admin server actions: a signed-out visitor and a
 * deactivated account both resolve to `null`, so callers can reject the
 * request with a single check. It performs no authorization beyond that; use
 * `isAdminUser` on the returned roles for admin-only operations.
 *
 * @returns The active session, or `null` when there is none or the user is inactive.
 *
 * @example
 * const session = await getActiveServerSession();
 *
 * if (!session || !isAdminUser(session.user.roles)) {
 *   return { ok: false, message: 'You do not have permission to view mails' };
 * }
 */
export const getActiveServerSession = async () => {
  const session = await getServerSession();

  if (!session?.user.isActive) return null;

  return session;
};
