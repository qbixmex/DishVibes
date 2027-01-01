import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from '@/app/auth/login/login-form';

const mocks = vi.hoisted(() => ({
  hardRedirect: vi.fn(),
  signInEmail: vi.fn(),
  signInSocial: vi.fn(),
  sendVerificationEmail: vi.fn(),
}));

vi.mock('@/lib/navigation', () => ({
  hardRedirect: mocks.hardRedirect,
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/lib/auth-client', () => ({
  authClient: {
    signIn: {
      email: mocks.signInEmail,
      social: mocks.signInSocial,
    },
    sendVerificationEmail: mocks.sendVerificationEmail,
  },
}));

const validCredentials = {
  email: 'john.doe@example.com',
  password: 'StrongPass123!',
};

const renderComponent = (props: React.ComponentProps<typeof LoginForm> = {}) => {
  const user = userEvent.setup();

  render(<LoginForm {...props} />);

  return { user };
};

const fillCredentials = async (
  user: ReturnType<typeof userEvent.setup>,
  values: Partial<typeof validCredentials> = {},
) => {
  const credentials = { ...validCredentials, ...values };

  if (credentials.email) {
    await user.type(screen.getByLabelText(/^email$/i), credentials.email);
  }

  if (credentials.password) {
    await user.type(screen.getByLabelText(/^password$/i), credentials.password);
  }
};

const submit = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: /^login$/i }));
};

describe('Tests on <LoginForm /> component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.signInEmail.mockResolvedValue({
      data: {
        user: {
          id: 'user_test_0001',
          name: 'James Stewart',
          email: validCredentials.email,
          roles: ['user'],
        },
      },
      error: null,
    });
  });

  test('Should show required errors when submitting an empty form', async () => {
    const { user } = renderComponent();

    await submit(user);

    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(mocks.signInEmail).not.toHaveBeenCalled();
  });

  test('Should show an error when the email has an invalid format', async () => {
    const { user } = renderComponent();

    await fillCredentials(user, { email: 'invalid-email' });
    await submit(user);

    expect(
      await screen.findByText('Email must be a valid email address'),
    ).toBeInTheDocument();
    expect(mocks.signInEmail).not.toHaveBeenCalled();
  });

  test('Should show an error when the password is shorter than 8 characters', async () => {
    const { user } = renderComponent();

    await fillCredentials(user, { password: 'short' });
    await submit(user);

    expect(
      await screen.findByText('Password must be at least 8 characters'),
    ).toBeInTheDocument();
    expect(mocks.signInEmail).not.toHaveBeenCalled();
  });

  test('Should show a generic error toast when authentication fails', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    mocks.signInEmail.mockResolvedValue({
      data: null,
      error: { status: 401, message: 'Invalid email or password' },
    });

    await fillCredentials(user);
    await submit(user);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Incorrect Data');
    });
    expect(toast.success).not.toHaveBeenCalled();
    expect(mocks.hardRedirect).not.toHaveBeenCalled();
  });

  test('Should offer to resend the verification email when the account is not verified', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    mocks.signInEmail.mockResolvedValue({
      data: null,
      error: {
        status: 403,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Email not verified',
      },
    });

    await fillCredentials(user);
    await submit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your email address is not verified.',
    );
    expect(
      screen.getByRole('button', { name: /resend verification email/i }),
    ).toBeInTheDocument();
    expect(toast.error).not.toHaveBeenCalled();
    expect(mocks.hardRedirect).not.toHaveBeenCalled();
  });

  test('Should resend the verification email and show a success toast', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    mocks.signInEmail.mockResolvedValue({
      data: null,
      error: {
        status: 403,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Email not verified',
      },
    });
    mocks.sendVerificationEmail.mockResolvedValue({
      data: { status: true },
      error: null,
    });

    await fillCredentials(user);
    await submit(user);

    await user.click(
      await screen.findByRole('button', {
        name: /resend verification email/i,
      }),
    );

    await waitFor(() => {
      expect(mocks.sendVerificationEmail).toHaveBeenCalledWith({
        email: validCredentials.email,
        callbackURL: '/auth/login',
      });
      expect(toast.success).toHaveBeenCalledWith(
        'Verification email sent. Check your inbox',
      );
    });
  });

  test('Should show an error toast when resending the verification email fails', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    mocks.signInEmail.mockResolvedValue({
      data: null,
      error: {
        status: 403,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Email not verified',
      },
    });
    mocks.sendVerificationEmail.mockResolvedValue({
      data: null,
      error: { status: 500, message: 'Internal error' },
    });

    await fillCredentials(user);
    await submit(user);

    await user.click(
      await screen.findByRole('button', {
        name: /resend verification email/i,
      }),
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Could not send the verification email',
      );
    });
  });

  test('Should redirect admins to the dashboard on successful login', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    mocks.signInEmail.mockResolvedValue({
      data: {
        user: {
          id: 'user_test_0001',
          name: 'James Stewart',
          email: validCredentials.email,
          roles: ['admin'],
        },
      },
      error: null,
    });

    await fillCredentials(user);
    await submit(user);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Signed in successfully');
      expect(mocks.hardRedirect).toHaveBeenCalledWith('/admin/dashboard');
    });
    expect(mocks.signInEmail).toHaveBeenCalledWith(validCredentials);
  });

  test('Should redirect regular users to their profile on successful login', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    await fillCredentials(user);
    await submit(user);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Signed in successfully');
      expect(mocks.hardRedirect).toHaveBeenCalledWith('/admin/user/profile');
    });
  });

  test('Should toggle password visibility without submitting the form', async () => {
    const { user } = renderComponent();
    const passwordInput = screen.getByLabelText(/^password$/i);
    const toggle = screen.getByRole('button', { name: 'Show password' });

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggle.querySelector('svg')).toHaveClass('lucide-eye-off');

    await user.click(toggle);

    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAccessibleName('Hide password');
    expect(toggle.querySelector('svg')).toHaveClass('lucide-eye');
    expect(mocks.signInEmail).not.toHaveBeenCalled();

    await user.click(toggle);

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggle).toHaveAccessibleName('Show password');
    expect(toggle.querySelector('svg')).toHaveClass('lucide-eye-off');
  });

  test('Should link the forgot password action to the recovery page', () => {
    renderComponent();

    expect(
      screen.getByRole('link', { name: /forgot your password/i }),
    ).toHaveAttribute('href', '/auth/forgot-password');
  });

  test('Should show a success message after a password reset', () => {
    renderComponent({ resetSuccess: true });

    expect(screen.getByRole('status')).toHaveTextContent(
      'Your password has been reset.',
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'You can now sign in with your new password.',
    );
  });

  test('Should start Google sign-in with the callback route', async () => {
    const { user } = renderComponent();

    mocks.signInSocial.mockResolvedValue({ data: {}, error: null });

    await user.click(
      screen.getByRole('button', { name: /continue with google/i }),
    );

    await waitFor(() => {
      expect(mocks.signInSocial).toHaveBeenCalledWith({
        provider: 'google',
        callbackURL: '/auth/callback',
      });
    });
  });

  test('Should forward a safe next path to the Google callback route', async () => {
    const { user } = renderComponent({ next: '/admin/dashboard' });

    mocks.signInSocial.mockResolvedValue({ data: {}, error: null });

    await user.click(
      screen.getByRole('button', { name: /continue with google/i }),
    );

    await waitFor(() => {
      expect(mocks.signInSocial).toHaveBeenCalledWith({
        provider: 'google',
        callbackURL: '/auth/callback?next=%2Fadmin%2Fdashboard',
      });
    });
  });

  test('Should show a Google access denied message', () => {
    renderComponent({ googleError: 'access_denied' });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not sign in with Google.',
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'If the app is in Testing mode, add your Google email as a test user and try again.',
    );
  });

  test('Should show the Google button pending state while redirecting', async () => {
    const { user } = renderComponent();

    mocks.signInSocial.mockReturnValue(new Promise(() => {}));

    await user.click(
      screen.getByRole('button', { name: /continue with google/i }),
    );

    const redirecting = await screen.findByRole('button', {
      name: /redirecting/i,
    });

    expect(redirecting).toBeDisabled();
  });
});
