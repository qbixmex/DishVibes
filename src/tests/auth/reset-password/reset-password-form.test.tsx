import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ResetPasswordForm } from '@/app/auth/reset-password/reset-password-form';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  refresh: vi.fn(),
  resetPassword: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mocks.replace,
    refresh: mocks.refresh,
  }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/lib/auth-client', () => ({
  authClient: {
    resetPassword: mocks.resetPassword,
  },
}));

const validValues = {
  password: 'StrongPass123!',
  confirmPassword: 'StrongPass123!',
};

const renderComponent = (token?: string) => {
  const user = userEvent.setup();

  render(<ResetPasswordForm token={token} />);

  return { user };
};

const fillForm = async (
  user: ReturnType<typeof userEvent.setup>,
  values: Partial<typeof validValues> = {},
) => {
  const data = { ...validValues, ...values };

  if (data.password) {
    await user.type(screen.getByLabelText(/^new password$/i), data.password);
  }

  if (data.confirmPassword) {
    await user.type(
      screen.getByLabelText(/^confirm password$/i),
      data.confirmPassword,
    );
  }
};

const submit = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: /^reset password$/i }));
};

describe('Tests on <ResetPasswordForm /> component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.resetPassword.mockResolvedValue({
      data: { status: true },
      error: null,
    });
  });

  test('Should show the invalid link state when the token is missing', () => {
    renderComponent();

    expect(screen.getByText('Invalid reset link')).toBeInTheDocument();
    expect(
      screen.getByText('This password reset link is invalid or has expired.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Request a new link' }),
    ).toHaveAttribute('href', '/auth/forgot-password');
    expect(screen.getByRole('link', { name: 'Back to login' })).toHaveAttribute(
      'href',
      '/auth/login',
    );
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });

  test('Should show required errors when submitting an empty form', async () => {
    const { user } = renderComponent('token_123');

    await submit(user);

    expect(await screen.findByText('Password is required')).toBeInTheDocument();
    expect(
      screen.getByText('Password confirmation is required'),
    ).toBeInTheDocument();
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });

  test('Should show an error when the password is shorter than 8 characters', async () => {
    const { user } = renderComponent('token_123');

    await fillForm(user, { password: 'short', confirmPassword: 'short' });
    await submit(user);

    expect(
      await screen.findByText('Password must be at least 8 characters'),
    ).toBeInTheDocument();
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });

  test('Should show an error when the password is too long', async () => {
    const { user } = renderComponent('token_123');
    const longPassword = 'a'.repeat(129);

    await fillForm(user, {
      password: longPassword,
      confirmPassword: longPassword,
    });
    await submit(user);

    expect(
      await screen.findByText('Password must be less than 128 characters'),
    ).toBeInTheDocument();
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });

  test.each(['password', 'Password', '11111111'])(
    'Should reject the common password "%s"',
    async (password) => {
      const { user } = renderComponent('token_123');

      await fillForm(user, { password, confirmPassword: password });
      await submit(user);

      expect(
        await screen.findByText('Password is too common'),
      ).toBeInTheDocument();
      expect(mocks.resetPassword).not.toHaveBeenCalled();
    },
  );

  test('Should show an error when the passwords do not match', async () => {
    const { user } = renderComponent('token_123');

    await fillForm(user, { confirmPassword: 'DifferentPass123!' });
    await submit(user);

    expect(
      await screen.findByText('Passwords do not match'),
    ).toBeInTheDocument();
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });

  test('Should reset the password and redirect to the login page with a success flag', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent('token_123');

    await fillForm(user);
    await submit(user);

    await waitFor(() => {
      expect(mocks.resetPassword).toHaveBeenCalledWith({
        newPassword: validValues.password,
        token: 'token_123',
      });
      expect(toast.success).toHaveBeenCalledWith(
        'Your password has been changed successfully.',
      );
      expect(mocks.replace).toHaveBeenCalledWith('/auth/login?reset=success');
      expect(mocks.refresh).toHaveBeenCalled();
    });
    expect(toast.error).not.toHaveBeenCalled();
  });

  test.each(['INVALID_TOKEN', 'USER_NOT_FOUND'])(
    'Should show the invalid link state when the API rejects the token with %s',
    async (code) => {
      const { user } = renderComponent('expired_token');

      mocks.resetPassword.mockResolvedValue({
        data: null,
        error: { code, message: 'Invalid token' },
      });

      await fillForm(user);
      await submit(user);

      expect(
        await screen.findByText('Invalid reset link'),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Request a new link' }),
      ).toHaveAttribute('href', '/auth/forgot-password');
      expect(mocks.replace).not.toHaveBeenCalled();
    },
  );

  test('Should show a clear message when the server rejects a common password', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent('token_123');

    mocks.resetPassword.mockResolvedValue({
      data: null,
      error: { code: 'COMMON_PASSWORD', message: 'Password is too common' },
    });

    await fillForm(user);
    await submit(user);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Password is too common');
    });
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(screen.queryByText('Invalid reset link')).not.toBeInTheDocument();
  });

  test('Should show a generic error toast when the reset fails', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent('token_123');

    mocks.resetPassword.mockResolvedValue({
      data: null,
      error: { status: 500, message: 'Internal error' },
    });

    await fillForm(user);
    await submit(user);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Could not reset your password');
    });
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  test('Should show a generic error toast when the reset request throws', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent('token_123');

    mocks.resetPassword.mockRejectedValue(new Error('Network error'));

    await fillForm(user);
    await submit(user);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Could not reset your password');
    });
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  test('Should toggle password and confirmation visibility independently', async () => {
    const { user } = renderComponent('token_123');
    const passwordInput = screen.getByLabelText(/^new password$/i);
    const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
    const toggles = screen.getAllByRole('button', { name: 'Show password' });

    expect(toggles).toHaveLength(2);
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(confirmPasswordInput).toHaveAttribute('type', 'password');

    await user.click(toggles[0]);

    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(confirmPasswordInput).toHaveAttribute('type', 'password');
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });
});
