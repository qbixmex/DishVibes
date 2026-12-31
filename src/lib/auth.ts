import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { prisma } from '@/lib/prisma';
import { sendVerificationEmail } from '@/lib/email';
import { hashPassword, verifyPassword } from '@/lib/password';
import { isCommonPassword } from '@/shared/constants/common-passwords';

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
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
      if (ctx.path !== '/sign-up/email') return;

      const body = ctx.body as { password?: unknown } | undefined;

      if (typeof body?.password === 'string' && isCommonPassword(body.password)) {
        throw new APIError('BAD_REQUEST', {
          code: 'COMMON_PASSWORD',
          message: 'Password is too common',
        });
      }
    }),
  },
  plugins: [nextCookies()],
});
