import { use, act } from 'react';

const shouldSuspend = vi.hoisted(() => ({ value: false }));

vi.mock('@/shared/components/search', () => ({
  Search: () => <span data-testid="search" />,
}));

vi.mock('@/shared/components/error-handler', () => ({
  ErrorHandler: () => null,
}));

vi.mock('@/app/admin/mails/(components)/mails-table', () => ({
  MailsTable: ({
    query,
    currentPage,
    perPage,
  }: {
    query: string;
    currentPage: string;
    perPage: string;
  }) => {
    if (shouldSuspend.value) {
      use(new Promise(() => {}));
    }

    return (
      <div
        data-testid="mails-table"
        data-query={query}
        data-current-page={currentPage}
        data-per-page={perPage}
      />
    );
  },
}));

vi.mock('@/app/admin/mails/(components)/mails-table-skeleton', () => ({
  MailsTableSkeleton: () => <div data-testid="mails-table-skeleton" />,
}));

import { MailsView } from '@/app/admin/mails/mails-view';
import { render, screen } from '@testing-library/react';

type SearchParams = {
  query?: string;
  page?: string;
  perPage?: string;
};

const renderComponent = async (params?: SearchParams) => {
  const ServerComponent = await MailsView({
    searchParams: Promise.resolve<SearchParams>({
      query: undefined,
      page: undefined,
      perPage: undefined,
      ...params,
    }),
  });

  return ServerComponent;
};

describe('Tests on MailsView', () => {
  beforeEach(() => {
    shouldSuspend.value = false;
  });

  test('Should render the page and its children', async () => {
    const ServerComponent = await renderComponent();

    render(ServerComponent);

    expect(screen.getByText('Mails')).toBeInTheDocument();
    expect(screen.getByTestId('search')).toBeInTheDocument();
    expect(screen.getByTestId('mails-table')).toBeInTheDocument();
  });

  test('Should forward the search params to the table', async () => {
    const ServerComponent = await renderComponent({
      query: 'jane',
      page: '2',
      perPage: '25',
    });

    render(ServerComponent);

    const table = screen.getByTestId('mails-table');

    expect(table).toHaveAttribute('data-query', 'jane');
    expect(table).toHaveAttribute('data-current-page', '2');
    expect(table).toHaveAttribute('data-per-page', '25');
  });

  test('Should render the skeleton while the table is loading', async () => {
    shouldSuspend.value = true;

    const ServerComponent = await renderComponent();

    await act(() => render(ServerComponent));

    expect(screen.getByTestId('mails-table-skeleton')).toBeInTheDocument();
  });
});
