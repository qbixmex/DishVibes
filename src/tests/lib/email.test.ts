vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
}));

vi.mock('resend', () => ({
  Resend: class {
    emails = {
      send: mocks.send,
    };
  },
}));

import {
  sendContactMessageEmail,
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from '@/lib/email';

const originalEnv = { ...process.env };

const verificationUrl =
  'http://localhost:3000/auth/verify-email?token=token_123';

describe('Tests on sendVerificationEmail()', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.EMAIL_FROM = 'Dish Vibes <onboarding@resend.dev>';
    mocks.send.mockResolvedValue({ data: { id: 'email_123' }, error: null });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  test('Should send the verification email with the configured sender', async () => {
    await sendVerificationEmail({
      to: 'john.doe@example.com',
      url: verificationUrl,
    });

    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'Dish Vibes <onboarding@resend.dev>',
        to: 'john.doe@example.com',
        subject: 'Verify your Dish Vibes account',
      }),
    );
  });

  test('Should include the verification link in the html and text bodies', async () => {
    await sendVerificationEmail({
      to: 'john.doe@example.com',
      url: verificationUrl,
    });

    const payload = mocks.send.mock.calls[0][0];

    expect(payload.html).toContain(`href="${verificationUrl}"`);
    expect(payload.html).toContain(verificationUrl);
    expect(payload.text).toContain(verificationUrl);
  });

  test('Should escape html characters in the verification link', async () => {
    const urlWithQuery =
      'http://localhost:3000/auth/verify-email?token=token_123&callbackURL=/auth/login';

    await sendVerificationEmail({
      to: 'john.doe@example.com',
      url: urlWithQuery,
    });

    const payload = mocks.send.mock.calls[0][0];

    expect(payload.html).toContain(
      'href="http://localhost:3000/auth/verify-email?token=token_123&amp;callbackURL=/auth/login"',
    );
  });

  test('Should throw when the Resend API key is missing', async () => {
    delete process.env.RESEND_API_KEY;

    await expect(
      sendVerificationEmail({
        to: 'john.doe@example.com',
        url: verificationUrl,
      }),
    ).rejects.toThrow('Missing Resend configuration');
    expect(mocks.send).not.toHaveBeenCalled();
  });

  test('Should throw when the sender address is missing', async () => {
    delete process.env.EMAIL_FROM;

    await expect(
      sendVerificationEmail({
        to: 'john.doe@example.com',
        url: verificationUrl,
      }),
    ).rejects.toThrow('Missing Resend configuration');
    expect(mocks.send).not.toHaveBeenCalled();
  });

  test('Should throw when Resend returns an error', async () => {
    mocks.send.mockResolvedValue({
      data: null,
      error: { name: 'validation_error', message: 'Invalid sender address' },
    });

    await expect(
      sendVerificationEmail({
        to: 'john.doe@example.com',
        url: verificationUrl,
      }),
    ).rejects.toThrow('Failed to send verification email');
  });
});

describe('Tests on sendPasswordResetEmail()', () => {
  const resetUrl =
    'http://localhost:3000/api/auth/reset-password/token_123?callbackURL=/auth/reset-password&source=email';
  const genericMessage =
    "Someone requested a password change for your Dish Vibes account. If it wasn't you, you can ignore this email.";

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.EMAIL_FROM = 'Dish Vibes <onboarding@resend.dev>';
    mocks.send.mockResolvedValue({ data: { id: 'email_123' }, error: null });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  test('Should send the password reset email in English', async () => {
    await sendPasswordResetEmail({
      to: 'john.doe@example.com',
      url: resetUrl,
    });

    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'Dish Vibes <onboarding@resend.dev>',
        to: 'john.doe@example.com',
        subject: 'Reset your Dish Vibes password',
      }),
    );

    const payload = mocks.send.mock.calls[0][0];

    expect(payload.html).toContain(genericMessage);
    expect(payload.text).toContain(genericMessage);
  });

  test('Should include the escaped reset link in the html and the raw link in the text body', async () => {
    await sendPasswordResetEmail({
      to: 'john.doe@example.com',
      url: resetUrl,
    });

    const payload = mocks.send.mock.calls[0][0];

    expect(payload.html).toContain(
      'href="http://localhost:3000/api/auth/reset-password/token_123?callbackURL=/auth/reset-password&amp;source=email"',
    );
    expect(payload.text).toContain(resetUrl);
  });

  test('Should throw when Resend returns an error', async () => {
    mocks.send.mockResolvedValue({
      data: null,
      error: { name: 'validation_error', message: 'Invalid sender address' },
    });

    await expect(
      sendPasswordResetEmail({
        to: 'john.doe@example.com',
        url: resetUrl,
      }),
    ).rejects.toThrow('Failed to send password reset email');
  });
});

describe('Tests on sendPasswordChangedEmail()', () => {
  const changedMessage =
    "Your Dish Vibes password was changed successfully. If you didn't make this change, contact us immediately.";

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.EMAIL_FROM = 'Dish Vibes <onboarding@resend.dev>';
    mocks.send.mockResolvedValue({ data: { id: 'email_123' }, error: null });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  test('Should send the password changed notification email in English', async () => {
    await sendPasswordChangedEmail({
      to: 'john.doe@example.com',
    });

    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'Dish Vibes <onboarding@resend.dev>',
        to: 'john.doe@example.com',
        subject: 'Your Dish Vibes password was changed',
      }),
    );

    const payload = mocks.send.mock.calls[0][0];

    expect(payload.html).toContain(changedMessage);
    expect(payload.text).toBe(changedMessage);
  });

  test('Should throw when Resend returns an error', async () => {
    mocks.send.mockResolvedValue({
      data: null,
      error: { name: 'validation_error', message: 'Invalid sender address' },
    });

    await expect(
      sendPasswordChangedEmail({
        to: 'john.doe@example.com',
      }),
    ).rejects.toThrow('Failed to send password changed email');
  });
});

describe('Tests on sendContactMessageEmail()', () => {
  const contactMessage = {
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+1 232-555-1232',
    message: 'Hello <script>alert("x")</script> & welcome',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.EMAIL_FROM = 'Dish Vibes <onboarding@resend.dev>';
    process.env.CONTACT_EMAIL = 'contact@dishvibes.com';
    mocks.send.mockResolvedValue({ data: { id: 'email_123' }, error: null });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  test('Should send the contact message to the configured recipient with reply-to', async () => {
    await sendContactMessageEmail(contactMessage);

    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'Dish Vibes <onboarding@resend.dev>',
        to: 'contact@dishvibes.com',
        replyTo: 'jane@example.com',
        subject: 'New contact message from Jane Doe',
      }),
    );
  });

  test('Should escape user input in the html body and keep the raw message in text', async () => {
    await sendContactMessageEmail(contactMessage);

    const payload = mocks.send.mock.calls[0][0];

    expect(payload.html).toContain(
      'Hello &lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; welcome',
    );
    expect(payload.html).not.toContain('<script>');
    expect(payload.text).toContain(contactMessage.message);
    expect(payload.text).toContain('jane@example.com');
  });

  test('Should throw when the contact recipient is missing', async () => {
    delete process.env.CONTACT_EMAIL;

    await expect(
      sendContactMessageEmail(contactMessage),
    ).rejects.toThrow('Missing contact email configuration');
    expect(mocks.send).not.toHaveBeenCalled();
  });

  test('Should throw when Resend returns an error', async () => {
    mocks.send.mockResolvedValue({
      data: null,
      error: { name: 'validation_error', message: 'Invalid sender address' },
    });

    await expect(
      sendContactMessageEmail(contactMessage),
    ).rejects.toThrow('Failed to send contact message email');
  });
});
