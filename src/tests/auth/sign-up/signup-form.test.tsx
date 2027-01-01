import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SignupForm } from '@/app/auth/sign-up/signup-form';

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  signUpEmail: vi.fn(),
  signInSocial: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mocks.push,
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
    signUp: {
      email: mocks.signUpEmail,
    },
    signIn: {
      social: mocks.signInSocial,
    },
  },
}));

const validValues = {
  fullName: 'John Doe',
  email: 'john.doe@example.com',
  password: 'StrongPass123!',
  confirmPassword: 'StrongPass123!',
};

const renderComponent = () => {
  const user = userEvent.setup();

  render(<SignupForm />);

  return { user };
};

const fillForm = async (
  user: ReturnType<typeof userEvent.setup>,
  values: Partial<typeof validValues> = {},
) => {
  const data = { ...validValues, ...values };

  if (data.fullName) {
    await user.type(screen.getByLabelText(/^full name$/i), data.fullName);
  }

  if (data.email) {
    await user.type(screen.getByLabelText(/^email$/i), data.email);
  }

  if (data.password) {
    await user.type(screen.getByLabelText(/^password$/i), data.password);
  }

  if (data.confirmPassword) {
    await user.type(
      screen.getByLabelText(/^confirm password$/i),
      data.confirmPassword,
    );
  }
};

const submit = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: /^create account$/i }));
};

describe('Tests on <SignupForm /> component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.signUpEmail.mockResolvedValue({
      data: {
        user: {
          id: 'user_test_0001',
          name: validValues.fullName,
          email: validValues.email,
        },
      },
      error: null,
    });
  });

  test('Should show required errors when submitting an empty form', async () => {
    const { user } = renderComponent();

    await submit(user);

    expect(await screen.findByText('Full name is required')).toBeInTheDocument();
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(
      screen.getByText('Password confirmation is required'),
    ).toBeInTheDocument();
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  test('Should show an error when the full name is too short', async () => {
    const { user } = renderComponent();

    await fillForm(user, { fullName: 'ab' });
    await submit(user);

    expect(
      await screen.findByText('Full name must be at least 3 characters'),
    ).toBeInTheDocument();
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  test('Should show an error when the full name is too long', async () => {
    const { user } = renderComponent();

    await fillForm(user, { fullName: 'a'.repeat(51) });
    await submit(user);

    expect(
      await screen.findByText('Full name must be less than 50 characters'),
    ).toBeInTheDocument();
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  test('Should show an error when the email has an invalid format', async () => {
    const { user } = renderComponent();

    await fillForm(user, { email: 'invalid-email' });
    await submit(user);

    expect(
      await screen.findByText('Email must be a valid email address'),
    ).toBeInTheDocument();
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  test('Should show an error when the password is too short', async () => {
    const { user } = renderComponent();

    await fillForm(user, {
      password: 'short',
      confirmPassword: 'short',
    });
    await submit(user);

    expect(
      await screen.findByText('Password must be at least 8 characters'),
    ).toBeInTheDocument();
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  test('Should show an error when the password is too long', async () => {
    const { user } = renderComponent();
    const longPassword = 'a'.repeat(129);

    await fillForm(user, {
      password: longPassword,
      confirmPassword: longPassword,
    });
    await submit(user);

    expect(
      await screen.findByText('Password must be less than 128 characters'),
    ).toBeInTheDocument();
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  test.each(['password', 'Password', '11111111'])(
    'Should reject the common password "%s"',
    async (password) => {
      const { user } = renderComponent();

      await fillForm(user, {
        password,
        confirmPassword: password,
      });
      await submit(user);

      expect(
        await screen.findByText('Password is too common'),
      ).toBeInTheDocument();
      expect(mocks.signUpEmail).not.toHaveBeenCalled();
    },
  );

  test('Should show an error when the confirmation password is too short', async () => {
    const { user } = renderComponent();

    await fillForm(user, {
      password: 'short',
      confirmPassword: 'short',
    });
    await submit(user);

    expect(
      await screen.findByText(
        'Password confirmation must be at least 8 characters',
      ),
    ).toBeInTheDocument();
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  test('Should show an error when the confirmation password is too long', async () => {
    const { user } = renderComponent();
    const longPassword = 'a'.repeat(129);

    await fillForm(user, {
      password: longPassword,
      confirmPassword: longPassword,
    });
    await submit(user);

    expect(
      await screen.findByText(
        'Password confirmation must be less than 128 characters',
      ),
    ).toBeInTheDocument();
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  test('Should show an error when the passwords do not match', async () => {
    const { user } = renderComponent();

    await fillForm(user, {
      confirmPassword: 'DifferentPass123!',
    });
    await submit(user);

    expect(
      await screen.findByText('Passwords do not match'),
    ).toBeInTheDocument();
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  test('Should register the user, show a success toast and redirect to login', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    await fillForm(user);
    await submit(user);

    await waitFor(() => {
      expect(mocks.signUpEmail).toHaveBeenCalledWith({
        name: validValues.fullName,
        email: validValues.email,
        password: validValues.password,
      });
      expect(toast.success).toHaveBeenCalledWith(
        'Account created. Check your email to verify your account.',
      );
      expect(mocks.push).toHaveBeenCalledWith('/auth/login');
      expect(mocks.refresh).toHaveBeenCalled();
    });
  });

  test.each([
    'USER_ALREADY_EXISTS',
    'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
  ])(
    'Should show a clear message when registration fails with %s',
    async (code) => {
      const { toast } = await import('sonner');
      const { user } = renderComponent();

      mocks.signUpEmail.mockResolvedValue({
        data: null,
        error: { status: 422, code, message: 'User already exists' },
      });

      await fillForm(user);
      await submit(user);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          'An account with this email already exists',
        );
      });
    },
  );

  test('Should show a generic error toast when registration fails', async () => {
    const { toast } = await import('sonner');
    const { user } = renderComponent();

    mocks.signUpEmail.mockResolvedValue({
      data: null,
      error: { status: 422, message: 'User already exists' },
    });

    await fillForm(user);
    await submit(user);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Incorrect Data');
    });
    expect(toast.success).not.toHaveBeenCalled();
    expect(mocks.push).not.toHaveBeenCalled();
  });

  test('Should start Google sign-up with the callback route', async () => {
    const { user } = renderComponent();

    mocks.signInSocial.mockResolvedValue({ data: {}, error: null });

    await user.click(
      screen.getByRole('button', { name: /sign up with google/i }),
    );

    await waitFor(() => {
      expect(mocks.signInSocial).toHaveBeenCalledWith({
        provider: 'google',
        callbackURL: '/auth/callback',
      });
    });
  });

  test('Should toggle password and confirmation visibility independently', async () => {
    const { user } = renderComponent();
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/^confirm password$/i);
    const toggles = screen.getAllByRole('button', { name: 'Show password' });

    expect(toggles).toHaveLength(2);
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(confirmPasswordInput).toHaveAttribute('type', 'password');
    expect(toggles[0].querySelector('svg')).toHaveClass('lucide-eye-off');
    expect(toggles[1].querySelector('svg')).toHaveClass('lucide-eye-off');

    await user.click(toggles[0]);

    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(confirmPasswordInput).toHaveAttribute('type', 'password');
    expect(toggles[0]).toHaveAccessibleName('Hide password');
    expect(toggles[0].querySelector('svg')).toHaveClass('lucide-eye');
    expect(toggles[1]).toHaveAccessibleName('Show password');
    expect(mocks.signUpEmail).not.toHaveBeenCalled();

    await user.click(toggles[1]);

    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(confirmPasswordInput).toHaveAttribute('type', 'text');
    expect(toggles[1]).toHaveAccessibleName('Hide password');
    expect(toggles[1].querySelector('svg')).toHaveClass('lucide-eye');

    await user.click(toggles[0]);
    await user.click(toggles[1]);

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(confirmPasswordInput).toHaveAttribute('type', 'password');
  });
});
