const { mockFetchMailsAction } = vi.hoisted(() => ({
  mockFetchMailsAction: vi.fn(),
}));

vi.mock('@/app/admin/mails/(actions)', () => ({
  fetchMailsAction: mockFetchMailsAction,
  deleteMailAction: vi.fn(),
}));

vi.mock('@/app/admin/mails/(components)/mails-per-page', () => ({
  MailsPerPage: () => <span data-testid="mails-per-page" />,
}));

vi.mock('@/app/admin/mails/(components)/show-mail', () => ({
  ShowMail: () => <span data-testid="show-mail" />,
}));

vi.mock('@/app/admin/mails/(components)/delete-mail', () => ({
  DeleteMail: () => <span data-testid="delete-mail" />,
}));

vi.mock('@/shared/components/pagination', () => ({
  Pagination: () => <span data-testid="pagination" />,
}));

import { MailsTable } from '@/app/admin/mails/(components)/mails-table';
import { render, screen } from '@testing-library/react';
import { mailsMock } from '../mocks/mails.mock';

const defaultResponse = {
  ok: true,
  message: 'Mails fetched successfully',
  mails: mailsMock,
  pagination: {
    currentPage: 1,
    totalPages: 1,
  },
  total: mailsMock.length,
};

type RenderOptions = Readonly<{
  query?: string;
  currentPage?: string;
  perPage?: string;
}>;

const renderComponent = async (options?: RenderOptions) => {
  const ServerComponent = await MailsTable({
    query: options?.query ?? '',
    currentPage: options?.currentPage ?? '1',
    perPage: options?.perPage ?? '',
  });

  return render(ServerComponent);
};

describe('Tests on MailsTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchMailsAction.mockResolvedValue(defaultResponse);
  });

  test('Should render the mails table with sender labels and names', async () => {
    await renderComponent();

    expect(screen.getByRole('table', { name: 'Mails' })).toBeInTheDocument();
    expect(
      screen.getByText('Dish Vibes <jane.doe@example.com>'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Dish Vibes <john.smith@example.com>'),
    ).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('John Smith')).toBeInTheDocument();
  });

  test('Should render the read and unread indicators', async () => {
    await renderComponent();

    expect(screen.getAllByLabelText('Unread mail')).toHaveLength(1);
    expect(screen.getAllByLabelText('Read mail')).toHaveLength(1);
  });

  test('Should link each sender label to its details page', async () => {
    await renderComponent();

    expect(
      screen.getByRole('link', {
        name: 'Dish Vibes <jane.doe@example.com>',
      }),
    ).toHaveAttribute('href', '/admin/mails/mail_test_0001');
  });

  test('Should render the row actions', async () => {
    await renderComponent();

    expect(screen.getAllByTestId('show-mail')).toHaveLength(2);
    expect(screen.getAllByTestId('delete-mail')).toHaveLength(2);
  });

  test('Should show the summary and the per-page selector', async () => {
    await renderComponent();

    expect(screen.getByText('Showing 1–2 of 2 mails')).toBeInTheDocument();
    expect(screen.getByTestId('mails-per-page')).toBeInTheDocument();
  });

  test('Should show the singular summary for a single mail', async () => {
    mockFetchMailsAction.mockResolvedValue({
      ...defaultResponse,
      mails: [mailsMock[0]],
      total: 1,
    });

    await renderComponent();

    expect(screen.getByText('Showing 1 of 1 mail')).toBeInTheDocument();
  });

  test('Should fetch the default page size', async () => {
    await renderComponent();

    expect(mockFetchMailsAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 10,
    });
  });

  test('Should fetch the requested page size and page', async () => {
    await renderComponent({ currentPage: '2', perPage: '25' });

    expect(mockFetchMailsAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 25,
      page: 2,
    });
  });

  test('Should fetch every mail when all is selected', async () => {
    mockFetchMailsAction.mockResolvedValue({
      ...defaultResponse,
      pagination: null,
    });

    await renderComponent({ perPage: 'all' });

    expect(mockFetchMailsAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 'all',
    });
    expect(screen.getByText('Showing 1–2 of 2 mails')).toBeInTheDocument();
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  test('Should hide the pagination when there is a single page', async () => {
    await renderComponent();

    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  test('Should render the pagination when there are multiple pages', async () => {
    mockFetchMailsAction.mockResolvedValue({
      ...defaultResponse,
      pagination: { currentPage: 1, totalPages: 3 },
      total: 30,
    });

    await renderComponent();

    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });

  test('Should render an empty state when there are no mails', async () => {
    mockFetchMailsAction.mockResolvedValue({
      ...defaultResponse,
      mails: [],
      pagination: null,
      total: 0,
    });

    await renderComponent();

    expect(screen.getByText('No mails found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  test('Should render an empty state when the fetch fails', async () => {
    mockFetchMailsAction.mockResolvedValue({
      ok: false,
      message: 'You must be signed in',
      mails: null,
      pagination: null,
      total: null,
    });

    await renderComponent();

    expect(screen.getByText('No mails found')).toBeInTheDocument();
  });
});
