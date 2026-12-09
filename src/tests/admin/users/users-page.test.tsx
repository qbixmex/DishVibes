vi.mock('@/app/admin/users/users-view', () => ({
  UsersView: () => <div data-testid="users-view" />,
}));

import UsersPage from '@/app/admin/users/page';
import { render, screen } from '@testing-library/react';

type SearchParams = {
  query?: string;
  page?: string;
  perPage?: string;
};

describe('Tests on UsersPage', () => {
  test('Should render the users view', async () => {
    const ServerComponent = await UsersPage({
      searchParams: Promise.resolve<SearchParams>({
        query: undefined,
        page: undefined,
      }),
    });

    render(ServerComponent);

    expect(screen.getByTestId('users-view')).toBeInTheDocument();
  });

  test('Should forward the search params to the view', async () => {
    const searchParams = Promise.resolve<SearchParams>({
      query: 'mia',
      page: '2',
    });

    const ServerComponent = await UsersPage({ searchParams });

    render(ServerComponent);

    expect(screen.getByTestId('users-view')).toBeInTheDocument();
    await expect(searchParams).resolves.toEqual({ query: 'mia', page: '2' });
  });
});
