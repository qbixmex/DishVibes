const { mockFetchCategoriesAction } = vi.hoisted(() => ({
  mockFetchCategoriesAction: vi.fn(),
}));

let currentSearch = 'page=1';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(currentSearch),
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
  total: categoriesMock.length,
};

const renderComponent = async (
  query = '',
  currentPage = '1',
  perPage = '',
) => {
  currentSearch = perPage ? `perPage=${perPage}` : '';

  const ServerComponent = await CategoriesTable({ query, currentPage, perPage });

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

  test('Should render the drag handles when there is no search', async () => {
    await renderComponent();

    expect(
      screen.getByRole('button', { name: 'Reorder Burgers' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reorder Pizza' }),
    ).toBeInTheDocument();
  });

  test('Should hide the drag handles while searching', async () => {
    await renderComponent('burger');

    expect(
      screen.queryByRole('button', { name: 'Reorder Burgers' }),
    ).not.toBeInTheDocument();
  });

  test('Should render the footer summary and the per-page selector', async () => {
    await renderComponent();

    expect(
      screen.getByText('Showing 1–2 of 2 categories'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Categories per page')).toHaveValue('12');
  });

  test('Should display global positions on a later page', async () => {
    mockFetchCategoriesAction.mockResolvedValue({
      ...defaultResponse,
      pagination: { currentPage: 2, totalPages: 2 },
      total: 14,
    });

    await renderComponent('', '2');

    expect(screen.getByText('13')).toBeInTheDocument();
    expect(screen.getByText('14')).toBeInTheDocument();
    expect(
      screen.getByText('Showing 13–14 of 14 categories'),
    ).toBeInTheDocument();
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

  test('Should forward the search term and the default page size', async () => {
    await renderComponent('burger');

    expect(mockFetchCategoriesAction).toHaveBeenCalledWith({
      searchTerm: 'burger',
      take: 12,
    });
  });

  test('Should forward the page and the selected page size', async () => {
    await renderComponent('', '2', '24');

    expect(mockFetchCategoriesAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 24,
      page: 2,
    });
    expect(screen.getByLabelText('Categories per page')).toHaveValue('24');
  });

  test('Should forward the all page size', async () => {
    await renderComponent('', '1', 'all');

    expect(mockFetchCategoriesAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 'all',
    });
    expect(screen.getByLabelText('Categories per page')).toHaveValue('all');
  });

  test('Should ignore invalid page values', async () => {
    await renderComponent('', 'not-a-number');

    expect(mockFetchCategoriesAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 12,
    });
  });

  test('Should render an empty state when there are no categories', async () => {
    mockFetchCategoriesAction.mockResolvedValue({
      ...defaultResponse,
      categories: [],
      total: 0,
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
      total: null,
    });

    await renderComponent();

    expect(screen.getByText('No categories found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
