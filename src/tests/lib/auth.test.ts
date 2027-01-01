vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  betterAuth: vi.fn((config: unknown) => config),
  prismaAdapter: vi.fn(() => ({})),
  nextCookies: vi.fn(() => ({})),
  sendVerificationEmail: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  sendPasswordChangedEmail: vi.fn(),
  prisma: {
    verification: {
      count: vi.fn(),
      findFirst: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  },
}));

vi.mock('better-auth', () => ({
  betterAuth: mocks.betterAuth,
}));

vi.mock('better-auth/api', () => ({
  createAuthMiddleware: (handler: unknown) => handler,
  APIError: class APIError extends Error {
    code?: string;

    constructor(status: string, body?: { code?: string; message?: string }) {
      super(body?.message ?? status);
      this.code = body?.code;
    }
  },
}));

vi.mock('better-auth/adapters/prisma', () => ({
  prismaAdapter: mocks.prismaAdapter,
}));

vi.mock('better-auth/next-js', () => ({
  nextCookies: mocks.nextCookies,
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mocks.prisma,
}));

vi.mock('@/lib/email', () => ({
  sendVerificationEmail: mocks.sendVerificationEmail,
  sendPasswordResetEmail: mocks.sendPasswordResetEmail,
  sendPasswordChangedEmail: mocks.sendPasswordChangedEmail,
}));

vi.mock('@/lib/password', () => ({
  hashPassword: vi.fn(),
  verifyPassword: vi.fn(),
}));

import '@/lib/auth';

type ResetPasswordUser = {
  id: string;
  email: string;
};

type AuthConfig = {
  socialProviders?: {
    google?: {
      clientId: string;
      clientSecret: string;
    };
  };
  account?: {
    accountLinking?: {
      enabled?: boolean;
      trustedProviders?: string[];
    };
  };
  emailAndPassword: {
    resetPasswordTokenExpiresIn?: number;
    revokeSessionsOnPasswordReset?: boolean;
    sendResetPassword?: (data: {
      user: ResetPasswordUser;
      url: string;
      token: string;
    }) => Promise<void>;
    onPasswordReset?: (data: {
      user: ResetPasswordUser;
    }) => Promise<void>;
  };
  hooks: {
    before: (ctx: { path: string; body?: unknown }) => Promise<void>;
  };
};

const config = mocks.betterAuth.mock.calls[0][0] as AuthConfig;

const activeUser: ResetPasswordUser = {
  id: 'user_123',
  email: 'john.doe@example.com',
};

const resetUrl =
  'http://localhost:3000/api/auth/reset-password/token_123?callbackURL=%2Fauth%2Freset-password';

describe('Tests on auth social provider configuration', () => {
  test('Should configure the Google provider from environment variables', () => {
    expect(config.socialProviders?.google).toEqual({
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    });
  });

  test('Should link existing accounts from trusted Google emails', () => {
    expect(config.account?.accountLinking).toEqual({
      enabled: true,
      trustedProviders: ['google'],
    });
  });
});

describe('Tests on auth reset password configuration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.prisma.verification.count.mockResolvedValue(1);
    mocks.prisma.verification.findFirst.mockResolvedValue({
      value: activeUser.id,
      expiresAt: new Date(Date.now() + 60_000),
    });
    mocks.prisma.user.findUnique.mockResolvedValue({ isActive: true });
    mocks.sendPasswordResetEmail.mockResolvedValue(undefined);
    mocks.sendPasswordChangedEmail.mockResolvedValue(undefined);
  });

  test('Should configure a 30 minute token expiration and revoke sessions on reset', () => {
    expect(config.emailAndPassword.resetPasswordTokenExpiresIn).toBe(1800);
    expect(config.emailAndPassword.revokeSessionsOnPasswordReset).toBe(true);
  });

  test('Should send the reset email for an active user under the email limit', async () => {
    await config.emailAndPassword.sendResetPassword?.({
      user: activeUser,
      url: resetUrl,
      token: 'token_123',
    });

    expect(mocks.sendPasswordResetEmail).toHaveBeenCalledWith({
      to: activeUser.email,
      url: resetUrl,
    });
  });

  test('Should not send the reset email for an inactive user', async () => {
    mocks.prisma.user.findUnique.mockResolvedValue({ isActive: false });

    await config.emailAndPassword.sendResetPassword?.({
      user: activeUser,
      url: resetUrl,
      token: 'token_123',
    });

    expect(mocks.prisma.verification.count).not.toHaveBeenCalled();
    expect(mocks.sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  test('Should not send more than 3 reset emails per user within 15 minutes', async () => {
    mocks.prisma.verification.count.mockResolvedValue(4);

    await config.emailAndPassword.sendResetPassword?.({
      user: activeUser,
      url: resetUrl,
      token: 'token_123',
    });

    expect(mocks.sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  test('Should log and swallow reset email failures', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    mocks.sendPasswordResetEmail.mockRejectedValue(new Error('Resend down'));

    await expect(
      config.emailAndPassword.sendResetPassword?.({
        user: activeUser,
        url: resetUrl,
        token: 'token_123',
      }),
    ).resolves.toBeUndefined();

    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });

  test('Should send the password changed notification after a reset', async () => {
    await config.emailAndPassword.onPasswordReset?.({ user: activeUser });

    expect(mocks.sendPasswordChangedEmail).toHaveBeenCalledWith({
      to: activeUser.email,
    });
  });

  test('Should log and swallow password changed email failures', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    mocks.sendPasswordChangedEmail.mockRejectedValue(new Error('Resend down'));

    await expect(
      config.emailAndPassword.onPasswordReset?.({ user: activeUser }),
    ).resolves.toBeUndefined();

    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });

  test('Should reject common passwords on reset', async () => {
    await expect(
      config.hooks.before({
        path: '/reset-password',
        body: { newPassword: 'password', token: 'token_123' },
      }),
    ).rejects.toMatchObject({ code: 'COMMON_PASSWORD' });
  });

  test('Should reject reset tokens belonging to inactive users', async () => {
    mocks.prisma.user.findUnique.mockResolvedValue({ isActive: false });

    await expect(
      config.hooks.before({
        path: '/reset-password',
        body: { newPassword: 'StrongPass123!', token: 'token_123' },
      }),
    ).rejects.toMatchObject({ code: 'INVALID_TOKEN' });
  });

  test('Should allow reset requests for active users with a valid token', async () => {
    await expect(
      config.hooks.before({
        path: '/reset-password',
        body: { newPassword: 'StrongPass123!', token: 'token_123' },
      }),
    ).resolves.toBeUndefined();
  });

  test('Should let expired or unknown tokens be handled by the endpoint', async () => {
    mocks.prisma.verification.findFirst.mockResolvedValue({
      value: activeUser.id,
      expiresAt: new Date(Date.now() - 60_000),
    });

    await expect(
      config.hooks.before({
        path: '/reset-password',
        body: { newPassword: 'StrongPass123!', token: 'expired_token' },
      }),
    ).resolves.toBeUndefined();

    expect(mocks.prisma.user.findUnique).not.toHaveBeenCalled();
  });
});
