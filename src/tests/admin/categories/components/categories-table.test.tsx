const { mockFetchCategoriesAction } = vi.hoisted(() => ({
  mockFetchCategoriesAction: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('page=1'),
  usePathname: () => '/admin/categories',
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock('@/app/admin/categories/(actions)', () => ({
  fetchCategoriesAction: mockFetchCategoriesAction,
  deleteCategoryAction: vi.fn(),
}));

vi.mock('@/app/admin/categories/(components)/edit-category', () => ({
  EditCategory: () => <span data-testid="edit-category" />,
}));

vi.mock('@/app/admin/categories/(components)/show-category', () => ({
  ShowCategory: () => <span data-testid="show-category" />,
}));

vi.mock('@/app/admin/categories/(components)/delete-category', () => ({
  DeleteCategory: () => <span data-testid="delete-category" />,
}));

vi.mock('@/shared/components/pagination', () => ({
  Pagination: () => <span data-testid="pagination" />,
}));

import { CategoriesTable } from '@/app/admin/categories/(components)/categories-table';
import { render, screen } from '@testing-library/react';
import { categoriesMock } from '../mocks/categories.mock';

const defaultResponse = {
  ok: true,
  message: 'Categories fetched successfully',
  categories: categoriesMock,
  pagination: {
    currentPage: 1,
    totalPages: 1,
  },
};

const renderComponent = async (query = '', currentPage = '1') => {
  const ServerComponent = await CategoriesTable({ query, currentPage });

  return render(ServerComponent);
};

describe('Tests on CategoriesTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchCategoriesAction.mockResolvedValue(defaultResponse);
  });

  test('Should render the categories table with its data', async () => {
    await renderComponent();

    expect(
      screen.getByRole('table', { name: /categories/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Burgers')).toBeInTheDocument();
    expect(screen.getByText('Pizza')).toBeInTheDocument();
    expect(screen.getByText('burgers')).toBeInTheDocument();
    expect(screen.getByText('pizza')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  test('Should not render the created column in the list', async () => {
    await renderComponent();

    expect(
      screen.queryByRole('columnheader', { name: /created/i }),
    ).not.toBeInTheDocument();

    for (const header of ['Order', 'Icon', 'Name', 'Slug', 'Aliases', 'Actions']) {
      expect(
        screen.getByRole('columnheader', { name: header }),
      ).toBeInTheDocument();
    }
  });

  test('Should render the category icons as links to the details page', async () => {
    await renderComponent();

    expect(
      screen.getByRole('link', { name: 'View Burgers' }),
    ).toHaveAttribute('href', '/admin/categories/cat_test_0001');
    expect(
      screen.getByRole('link', { name: 'View Pizza' }),
    ).toHaveAttribute('href', '/admin/categories/cat_test_0002');
  });

  test('Should render up to three aliases and a +N badge', async () => {
    await renderComponent();

    expect(screen.getByText('burger')).toBeInTheDocument();
    expect(screen.getByText('hamburgers')).toBeInTheDocument();
    expect(screen.getByText('cheeseburger')).toBeInTheDocument();
    expect(screen.queryByText('patty')).not.toBeInTheDocument();
    expect(screen.getByLabelText('1 more aliases')).toHaveTextContent('+1');
  });

  test('Should render a dash when a category has no aliases', async () => {
    await renderComponent();

    expect(screen.getByText('—')).toBeInTheDocument();
  });

  test('Should render the row actions', async () => {
    await renderComponent();

    expect(screen.getAllByTestId('show-category')).toHaveLength(2);
    expect(screen.getAllByTestId('edit-category')).toHaveLength(2);
    expect(screen.getAllByTestId('delete-category')).toHaveLength(2);
  });

  test('Should hide the pagination when there is a single page', async () => {
    await renderComponent();

    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  test('Should render the pagination when there are multiple pages', async () => {
    mockFetchCategoriesAction.mockResolvedValue({
      ...defaultResponse,
      pagination: { currentPage: 1, totalPages: 2 },
    });

    await renderComponent();

    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });

  test('Should forward the search term without a page for the first page', async () => {
    await renderComponent('burger', '1');

    expect(mockFetchCategoriesAction).toHaveBeenCalledWith({
      searchTerm: 'burger',
    });
  });

  test('Should forward the page when it is greater than one', async () => {
    await renderComponent('burger', '2');

    expect(mockFetchCategoriesAction).toHaveBeenCalledWith({
      searchTerm: 'burger',
      page: 2,
    });
  });

  test('Should ignore invalid page values', async () => {
    await renderComponent('', 'not-a-number');

    expect(mockFetchCategoriesAction).toHaveBeenCalledWith({
      searchTerm: '',
    });
  });

  test('Should render an empty state when there are no categories', async () => {
    mockFetchCategoriesAction.mockResolvedValue({
      ...defaultResponse,
      categories: [],
    });

    await renderComponent();

    expect(screen.getByText('No categories found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  test('Should render an empty state when the request fails', async () => {
    mockFetchCategoriesAction.mockResolvedValue({
      ok: false,
      message: 'Categories could not be fetched',
      categories: null,
      pagination: null,
    });

    await renderComponent();

    expect(screen.getByText('No categories found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
