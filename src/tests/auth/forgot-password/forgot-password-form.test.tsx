import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ForgotPasswordForm } from '@/app/auth/forgot-password/forgot-password-form';

const mocks = vi.hoisted(() => ({
  requestPasswordReset: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/lib/auth-client', () => ({
  authClient: {
    requestPasswordReset: mocks.requestPasswordReset,
  },
}));

const genericSuccessMessage =
  'If an account exists for that email, we have sent password reset instructions.';

const renderComponent = () => {
  const user = userEvent.setup();

  render(<ForgotPasswordForm />);

  return { user };
};

const submit = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: /^send reset link$/i }));
};

describe('Tests on <ForgotPasswordForm /> component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requestPasswordReset.mockResolvedValue({
      data: { status: true },
      error: null,
    });
  });

  test('Should show a required error when submitting an empty form', async () => {
    const { user } = renderComponent();

    await submit(user);

    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(mocks.requestPasswordReset).not.toHaveBeenCalled();
  });

  test('Should show an error when the email has an invalid format', async () => {
    const { user } = renderComponent();

    await user.type(screen.getByLabelText(/^email$/i), 'invalid-email');
    await submit(user);

    expect(
      await screen.findByText('Email must be a valid email address'),
    ).toBeInTheDocument();
    expect(mocks.requestPasswordReset).not.toHaveBeenCalled();
  });

  test('Should request the password reset and show the generic success message', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    await user.type(
      screen.getByLabelText(/^email$/i),
      'john.doe@example.com',
    );
    await submit(user);

    await waitFor(() => {
      expect(mocks.requestPasswordReset).toHaveBeenCalledWith({
        email: 'john.doe@example.com',
        redirectTo: '/auth/reset-password',
      });
      expect(toast.success).toHaveBeenCalledWith(genericSuccessMessage);
    });
    expect(toast.error).not.toHaveBeenCalled();
  });

  test('Should show a generic error toast when the request fails', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    mocks.requestPasswordReset.mockResolvedValue({
      data: null,
      error: { status: 500, message: 'Internal error' },
    });

    await user.type(
      screen.getByLabelText(/^email$/i),
      'john.doe@example.com',
    );
    await submit(user);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Could not send the reset email',
      );
    });
    expect(toast.success).not.toHaveBeenCalled();
  });

  test('Should show a rate limit message when there are too many requests', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    mocks.requestPasswordReset.mockResolvedValue({
      data: null,
      error: { status: 429, message: 'Too many requests' },
    });

    await user.type(
      screen.getByLabelText(/^email$/i),
      'john.doe@example.com',
    );
    await submit(user);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Too many requests. Please try again later.',
      );
    });
    expect(toast.success).not.toHaveBeenCalled();
  });

  test('Should show a generic error toast when the request throws', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    mocks.requestPasswordReset.mockRejectedValue(new Error('Network error'));

    await user.type(
      screen.getByLabelText(/^email$/i),
      'john.doe@example.com',
    );
    await submit(user);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Could not send the reset email',
      );
    });
  });

  test('Should link back to the login page', () => {
    renderComponent();

    expect(screen.getByRole('link', { name: 'Back to login' })).toHaveAttribute(
      'href',
      '/auth/login',
    );
  });
});
