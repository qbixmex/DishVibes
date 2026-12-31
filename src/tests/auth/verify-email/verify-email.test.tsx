import { render, screen, waitFor } from '@testing-library/react';
import { VerifyEmail } from '@/app/auth/verify-email/verify-email';

const mocks = vi.hoisted(() => ({
  verifyEmail: vi.fn(),
}));

vi.mock('@/lib/auth-client', () => ({
  authClient: {
    verifyEmail: mocks.verifyEmail,
  },
}));

describe('Tests on <VerifyEmail /> component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verifyEmail.mockResolvedValue({
      data: { status: true },
      error: null,
    });
  });

  test('Should verify the token on mount and show the success state', async () => {
    render(<VerifyEmail token="token_123" />);

    await waitFor(() => {
      expect(mocks.verifyEmail).toHaveBeenCalledTimes(1);
      expect(mocks.verifyEmail).toHaveBeenCalledWith({
        query: { token: 'token_123', callbackURL: '/auth/login' },
      });
    });

    expect(
      await screen.findByText('Your email address has been verified.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to login' })).toHaveAttribute(
      'href',
      '/auth/login',
    );
  });

  test('Should show the error state when the token is rejected', async () => {
    mocks.verifyEmail.mockResolvedValue({
      data: null,
      error: { code: 'INVALID_TOKEN', message: 'Invalid token' },
    });

    render(<VerifyEmail token="expired_token" />);

    expect(
      await screen.findByText('We could not verify your email address.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to login' })).toHaveAttribute(
      'href',
      '/auth/login',
    );
  });

  test('Should show the error state when the verification request throws', async () => {
    mocks.verifyEmail.mockRejectedValue(new Error('Network error'));

    render(<VerifyEmail token="token_123" />);

    expect(
      await screen.findByText('We could not verify your email address.'),
    ).toBeInTheDocument();
  });

  test('Should not call the API and show the error state when the token is missing', () => {
    render(<VerifyEmail />);

    expect(
      screen.getByText('We could not verify your email address.'),
    ).toBeInTheDocument();
    expect(mocks.verifyEmail).not.toHaveBeenCalled();
  });
});
