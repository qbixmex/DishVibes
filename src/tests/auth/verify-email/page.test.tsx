import { render, screen } from '@testing-library/react';
import VerifyEmailPage from '@/app/auth/verify-email/page';
import type { ComponentProps } from 'react';

vi.mock('@/app/auth/verify-email/verify-email', () => ({
  VerifyEmail: ({ token }: { token?: string }) => (
    <div data-testid="verify-email">token:{String(token)}</div>
  ),
}));

type PageProps = ComponentProps<typeof VerifyEmailPage>;

const renderPage = async (searchParams: PageProps['searchParams']) => {
  render(await VerifyEmailPage({ searchParams }));
};

describe('Tests on <VerifyEmailPage /> page', () => {
  test('Should pass the token from the search params to the form', async () => {
    await renderPage(Promise.resolve({ token: 'token_123' }));

    expect(screen.getByTestId('verify-email')).toHaveTextContent(
      'token:token_123',
    );
  });

  test('Should pass an undefined token when the search param is missing', async () => {
    await renderPage(Promise.resolve({}));

    expect(screen.getByTestId('verify-email')).toHaveTextContent(
      'token:undefined',
    );
  });

  test('Should ignore token search params that are not a single string', async () => {
    await renderPage(Promise.resolve({ token: ['token_1', 'token_2'] }));

    expect(screen.getByTestId('verify-email')).toHaveTextContent(
      'token:undefined',
    );
  });
});
