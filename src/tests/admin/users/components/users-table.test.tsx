const { mockFetchUsersAction } = vi.hoisted(() => ({
  mockFetchUsersAction: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('page=1'),
  usePathname: () => '/admin/users',
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock('@/app/admin/users/(actions)', () => ({
  fetchUsersAction: mockFetchUsersAction,
  updateUserStateAction: vi.fn(),
}));

vi.mock('@/app/admin/users/(components)/edit-user', () => ({
  EditUser: () => <span data-testid="edit-user" />,
}));

vi.mock('@/app/admin/users/(components)/show-profile', () => ({
  ShowProfile: () => <span data-testid="show-profile" />,
}));

vi.mock('@/app/admin/users/(components)/delete-user', () => ({
  DeleteUser: () => <span data-testid="delete-user" />,
}));

vi.mock('@/shared/components/active-switch', () => ({
  ActiveSwitch: () => <span data-testid="active-switch" />,
}));

vi.mock('@/shared/components/pagination', () => ({
  Pagination: () => <span data-testid="pagination" />,
}));

import { UsersTable } from '@/app/admin/users/(components)/users-table';
import { render, screen } from '@testing-library/react';
import { usersMock } from '../mocks/users.mock';

const defaultResponse = {
  ok: true,
  message: 'Users fetched successfully',
  users: usersMock,
  pagination: {
    currentPage: 1,
    totalPages: 1,
  },
};

const renderComponent = async () => {
  const ServerComponent = await UsersTable({ query: '', currentPage: '1' });

  return render(ServerComponent);
};

describe('Tests on UsersTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchUsersAction.mockResolvedValue(defaultResponse);
  });

  test('Should render the users table with its data', async () => {
    await renderComponent();

    expect(
      screen.getByRole('table', { name: /users/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('test.user@example.com')).toBeInTheDocument();
    expect(screen.getByText('jane.doe@example.com')).toBeInTheDocument();
  });

  test('Should render the roles and verification badges', async () => {
    await renderComponent();

    expect(screen.getByText('admin')).toBeInTheDocument();
    expect(screen.getAllByLabelText('Email verified')).toHaveLength(1);
    expect(screen.getAllByLabelText('Email not verified')).toHaveLength(1);
  });

  test('Should render the row actions and active switches', async () => {
    await renderComponent();

    expect(screen.getAllByTestId('show-profile')).toHaveLength(2);
    expect(screen.getAllByTestId('edit-user')).toHaveLength(2);
    expect(screen.getAllByTestId('delete-user')).toHaveLength(2);
    expect(screen.getAllByTestId('active-switch')).toHaveLength(2);
  });

  test('Should hide the pagination when there is a single page', async () => {
    await renderComponent();

    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  test('Should render the pagination when there are multiple pages', async () => {
    mockFetchUsersAction.mockResolvedValue({
      ...defaultResponse,
      pagination: { currentPage: 1, totalPages: 2 },
    });

    await renderComponent();

    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });

  test('Should render an empty state when there are no users', async () => {
    mockFetchUsersAction.mockResolvedValue({
      ...defaultResponse,
      users: [],
    });

    await renderComponent();

    expect(screen.getByText('No users found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
