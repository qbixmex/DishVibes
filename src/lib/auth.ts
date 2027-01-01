import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { prisma } from '@/lib/prisma';
import {
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from '@/lib/email';
import { hashPassword, verifyPassword } from '@/lib/password';
import { isCommonPassword } from '@/shared/constants/common-passwords';

const RESET_PASSWORD_TOKEN_TTL_SECONDS = 30 * 60;
const RESET_PASSWORD_EMAIL_LIMIT = 3;
const RESET_PASSWORD_EMAIL_WINDOW_MS = 15 * 60 * 1000;
const RESET_PASSWORD_IDENTIFIER_PREFIX = 'reset-password:';

const hasReachedResetPasswordEmailLimit = async (
  userId: string,
): Promise<boolean> => {
  const requestsInWindow = await prisma.verification.count({
    where: {
      value: userId,
      identifier: { startsWith: RESET_PASSWORD_IDENTIFIER_PREFIX },
      createdAt: {
        gte: new Date(Date.now() - RESET_PASSWORD_EMAIL_WINDOW_MS),
      },
    },
  });

  return requestsInWindow > RESET_PASSWORD_EMAIL_LIMIT;
};

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['google'],
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    resetPasswordTokenExpiresIn: RESET_PASSWORD_TOKEN_TTL_SECONDS,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      const currentUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: { isActive: true },
      });

      if (!currentUser?.isActive) return;
      if (await hasReachedResetPasswordEmailLimit(user.id)) return;

      try {
        await sendPasswordResetEmail({ to: user.email, url });
      } catch (error) {
        console.error('Failed to send password reset email', error);
      }
    },
    onPasswordReset: async ({ user }) => {
      try {
        await sendPasswordChangedEmail({ to: user.email });
      } catch (error) {
        console.error('Failed to send password changed email', error);
      }
    },
    password: {
      hash: hashPassword,
      verify: ({ password, hash }) => verifyPassword(password, hash),
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: false,
    sendVerificationEmail: async ({ user, token }) => {
      const baseUrl = (
        process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'
      ).replace(/\/$/, '');
      const url = `${baseUrl}/auth/verify-email?token=${encodeURIComponent(token)}`;

      await sendVerificationEmail({ to: user.email, url });
    },
  },
  user: {
    fields: {
      image: 'imageUrl',
    },
    additionalFields: {
      roles: {
        type: 'string[]',
        required: false,
        defaultValue: ['user'],
        input: false,
      },
      isActive: {
        type: 'boolean',
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { isActive: true },
          });

          if (!user?.isActive) {
            throw new APIError('FORBIDDEN', {
              code: 'ACCOUNT_DISABLED',
              message: 'Your account has been deactivated',
            });
          }
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === '/sign-up/email') {
        const body = ctx.body as { password?: unknown } | undefined;

        if (
          typeof body?.password === 'string' &&
          isCommonPassword(body.password)
        ) {
          throw new APIError('BAD_REQUEST', {
            code: 'COMMON_PASSWORD',
            message: 'Password is too common',
          });
        }

        return;
      }

      if (ctx.path !== '/reset-password') return;

      const body = ctx.body as
        | { token?: unknown; newPassword?: unknown }
        | undefined;

      if (
        typeof body?.newPassword === 'string' &&
        isCommonPassword(body.newPassword)
      ) {
        throw new APIError('BAD_REQUEST', {
          code: 'COMMON_PASSWORD',
          message: 'Password is too common',
        });
      }

      if (typeof body?.token !== 'string' || !body.token) return;

      const verification = await prisma.verification.findFirst({
        where: {
          identifier: `${RESET_PASSWORD_IDENTIFIER_PREFIX}${body.token}`,
        },
        select: { value: true, expiresAt: true },
      });

      if (!verification || verification.expiresAt <= new Date()) return;

      const user = await prisma.user.findUnique({
        where: { id: verification.value },
        select: { isActive: true },
      });

      if (!user?.isActive) {
        throw new APIError('BAD_REQUEST', {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired token',
        });
      }
    }),
  },
  plugins: [nextCookies()],
});
