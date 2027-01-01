import { render, screen } from '@testing-library/react';
import ForgotPasswordPage from '@/app/auth/forgot-password/page';

vi.mock('@/app/auth/forgot-password/forgot-password-form', () => ({
  ForgotPasswordForm: () => <div data-testid="forgot-password-form" />,
}));

describe('Tests on <ForgotPasswordPage /> page', () => {
  test('Should render the forgot password form', () => {
    render(<ForgotPasswordPage />);

    expect(screen.getByTestId('forgot-password-form')).toBeInTheDocument();
  });
});
