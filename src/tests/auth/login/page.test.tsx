import { render, screen } from '@testing-library/react';
import LoginPage from '@/app/auth/login/page';
import type { ComponentProps } from 'react';

vi.mock('@/app/auth/login/login-form', () => ({
  LoginForm: ({
    next,
    resetSuccess,
  }: {
    next?: string;
    resetSuccess?: boolean;
  }) => (
    <div data-testid="login-form">
      next:{String(next)} reset:{String(resetSuccess)}
    </div>
  ),
}));

type PageProps = ComponentProps<typeof LoginPage>;

const renderPage = async (searchParams: PageProps['searchParams']) => {
  render(await LoginPage({ searchParams }));
};

describe('Tests on <LoginPage /> page', () => {
  test('Should pass the next and reset success search params to the form', async () => {
    await renderPage(
      Promise.resolve({ next: '/admin/dashboard', reset: 'success' }),
    );

    expect(screen.getByTestId('login-form')).toHaveTextContent(
      'next:/admin/dashboard reset:true',
    );
  });

  test('Should pass an undefined next path and no reset success by default', async () => {
    await renderPage(Promise.resolve({}));

    expect(screen.getByTestId('login-form')).toHaveTextContent(
      'next:undefined reset:false',
    );
  });

  test('Should ignore search params that are not a single string', async () => {
    await renderPage(
      Promise.resolve({
        next: ['/admin/dashboard', '/admin/users'],
        reset: ['success', 'success'],
      }),
    );

    expect(screen.getByTestId('login-form')).toHaveTextContent(
      'next:undefined reset:false',
    );
  });
});
