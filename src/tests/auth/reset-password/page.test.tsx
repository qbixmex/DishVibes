import { render, screen } from '@testing-library/react';
import ResetPasswordPage from '@/app/auth/reset-password/page';
import type { ComponentProps } from 'react';

vi.mock('@/app/auth/reset-password/reset-password-form', () => ({
  ResetPasswordForm: ({ token }: { token?: string }) => (
    <div data-testid="reset-password-form">token:{String(token)}</div>
  ),
}));

type PageProps = ComponentProps<typeof ResetPasswordPage>;

const renderPage = async (searchParams: PageProps['searchParams']) => {
  render(await ResetPasswordPage({ searchParams }));
};

describe('Tests on <ResetPasswordPage /> page', () => {
  test('Should pass the token from the search params to the form', async () => {
    await renderPage(Promise.resolve({ token: 'token_123' }));

    expect(screen.getByTestId('reset-password-form')).toHaveTextContent(
      'token:token_123',
    );
  });

  test('Should pass an undefined token when the search param is missing', async () => {
    await renderPage(Promise.resolve({}));

    expect(screen.getByTestId('reset-password-form')).toHaveTextContent(
      'token:undefined',
    );
  });

  test('Should ignore the token when an error search param is present', async () => {
    await renderPage(
      Promise.resolve({ token: 'token_123', error: 'INVALID_TOKEN' }),
    );

    expect(screen.getByTestId('reset-password-form')).toHaveTextContent(
      'token:undefined',
    );
  });

  test('Should ignore token search params that are not a single string', async () => {
    await renderPage(Promise.resolve({ token: ['token_1', 'token_2'] }));

    expect(screen.getByTestId('reset-password-form')).toHaveTextContent(
      'token:undefined',
    );
  });
});
