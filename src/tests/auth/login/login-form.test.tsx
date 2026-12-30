import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from '@/app/auth/login/login-form';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  refresh: vi.fn(),
  signInEmail: vi.fn(),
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
    signIn: {
      email: mocks.signInEmail,
    },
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
    expect(mocks.replace).not.toHaveBeenCalled();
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
      expect(mocks.replace).toHaveBeenCalledWith('/admin/dashboard');
      expect(mocks.refresh).toHaveBeenCalled();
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
      expect(mocks.replace).toHaveBeenCalledWith('/admin/user/profile');
      expect(mocks.refresh).toHaveBeenCalled();
    });
  });
});
