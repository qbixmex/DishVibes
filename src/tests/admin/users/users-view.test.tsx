import { use, act } from 'react';

const shouldSuspend = vi.hoisted(() => ({ value: false }));

vi.mock('@/shared/components/search', () => ({
  Search: () => <span data-testid="search" />,
}));

vi.mock('@/shared/components/error-handler', () => ({
  ErrorHandler: () => null,
}));

vi.mock('@/app/admin/users/(components)/create-user', () => ({
  CreateUser: () => <span data-testid="create-user" />,
}));

vi.mock('@/app/admin/users/(components)/users-table', () => ({
  UsersTable: ({ perPage }: { perPage: string }) => {
    if (shouldSuspend.value) {
      use(new Promise(() => {}));
    }

    return <div data-testid="users-table" data-per-page={perPage} />;
  },
}));

import { UsersView } from '@/app/admin/users/users-view';
import { render, screen } from '@testing-library/react';

type SearchParams = {
  query?: string;
  page?: string;
  perPage?: string;
};

const renderComponent = async (params?: SearchParams) => {
  const ServerComponent = await UsersView({
    searchParams: Promise.resolve<SearchParams>({
      query: undefined,
      page: undefined,
      perPage: undefined,
      ...params,
    }),
  });

  return ServerComponent;
};

describe('Tests on UsersView', () => {
  beforeEach(() => {
    shouldSuspend.value = false;
  });

  test('Should render the page and its children', async () => {
    const ServerComponent = await renderComponent();

    render(ServerComponent);

    expect(screen.getByText('Users')).toBeInTheDocument();
    expect(screen.getByTestId('search')).toBeInTheDocument();
    expect(screen.getByTestId('create-user')).toBeInTheDocument();
    expect(screen.getByTestId('users-table')).toBeInTheDocument();
  });

  test('Should forward the per-page value to the table', async () => {
    const ServerComponent = await renderComponent({ perPage: '24' });

    render(ServerComponent);

    expect(screen.getByTestId('users-table')).toHaveAttribute(
      'data-per-page',
      '24',
    );
  });

  test('Should render the skeleton while the table is loading', async () => {
    shouldSuspend.value = true;

    const ServerComponent = await renderComponent();

    await act(() => render(ServerComponent));

    expect(screen.getByTestId('users-table-skeleton')).toBeInTheDocument();
  });
});
