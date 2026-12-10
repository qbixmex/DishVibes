import type { DishWithCategory } from '@/app/admin/dishes/(services)/fetch-dishes.api';

const { mockFetchDishesAction, mockFetchCategoryDishesAction } = vi.hoisted(
  () => ({
    mockFetchDishesAction: vi.fn(),
    mockFetchCategoryDishesAction: vi.fn(),
  }),
);

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('page=1'),
  usePathname: () => '/admin/dishes',
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock('@/app/admin/dishes/(actions)', () => ({
  fetchDishesAction: mockFetchDishesAction,
  fetchCategoryDishesAction: mockFetchCategoryDishesAction,
  reorderDishesAction: vi.fn(),
  deleteDishAction: vi.fn(),
  updateDishActiveStateAction: vi.fn(),
  updateDishFeaturedStateAction: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(components)/edit-dish', () => ({
  EditDish: () => <span data-testid="edit-dish" />,
}));

vi.mock('@/app/admin/dishes/(components)/show-dish', () => ({
  ShowDish: () => <span data-testid="show-dish" />,
}));

vi.mock('@/app/admin/dishes/(components)/delete-dish', () => ({
  DeleteDish: () => <span data-testid="delete-dish" />,
}));

vi.mock('@/shared/components/pagination', () => ({
  Pagination: () => <span data-testid="pagination" />,
}));

import { DishesTable } from '@/app/admin/dishes/(components)/dishes-table';
import { render, screen } from '@testing-library/react';

const dishesMock: DishWithCategory[] = [
  {
    id: 'dish_test_0001',
    name: 'Pepperoni Pizza',
    slug: 'pepperoni-pizza',
    description: 'Mozzarella cheese, pepperoni and tomato sauce.',
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/pizza.jpg',
    price: 12.95,
    featured: true,
    isActive: true,
    aliases: ['pepperoni', 'pizza', 'pepperoni-pie', 'pie'],
    sortOrder: 1,
    categoryId: 'cat_test_0001',
    createdAt: new Date('2025-01-01T10:00:00.000Z'),
    updatedAt: new Date('2025-02-01T10:00:00.000Z'),
    category: {
      id: 'cat_test_0001',
      name: 'Pizza',
      slug: 'pizza',
    },
  },
  {
    id: 'dish_test_0002',
    name: 'Classic Burger',
    slug: 'classic-burger',
    description: 'Beef patty, cheddar cheese and pickles.',
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/burger.jpg',
    price: 9.5,
    featured: false,
    isActive: false,
    aliases: [],
    sortOrder: 2,
    categoryId: 'cat_test_0002',
    createdAt: new Date('2025-03-01T10:00:00.000Z'),
    updatedAt: new Date('2025-04-01T10:00:00.000Z'),
    category: {
      id: 'cat_test_0002',
      name: 'Burgers',
      slug: 'burgers',
    },
  },
];

const defaultResponse = {
  ok: true,
  message: 'Dishes fetched successfully',
  dishes: dishesMock,
  pagination: {
    currentPage: 1,
    totalPages: 1,
  },
  total: 2,
};

const renderComponent = async (
  query = '',
  currentPage = '1',
  category = '',
  featured = '',
  perPage = '8',
) => {
  const ServerComponent = await DishesTable({
    query,
    currentPage,
    category,
    featured,
    perPage,
  });

  return render(ServerComponent);
};

describe('Tests on DishesTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchDishesAction.mockResolvedValue(defaultResponse);
    mockFetchCategoryDishesAction.mockResolvedValue({
      ok: true,
      message: 'Category dishes fetched successfully',
      dishes: dishesMock,
    });
  });

  test('Should render the dishes table with its data', async () => {
    await renderComponent();

    expect(screen.getByRole('table', { name: /dishes/i })).toBeInTheDocument();
    expect(screen.getByText('Pepperoni Pizza')).toBeInTheDocument();
    expect(screen.getByText('pepperoni-pizza')).toBeInTheDocument();
    expect(screen.getByText('Classic Burger')).toBeInTheDocument();
    expect(screen.getByText('classic-burger')).toBeInTheDocument();
    expect(screen.getByText('Pizza')).toBeInTheDocument();
    expect(screen.getByText('Burgers')).toBeInTheDocument();
    expect(screen.getByText('$12.95')).toBeInTheDocument();
    expect(screen.getByText('$9.50')).toBeInTheDocument();
  });

  test('Should render every column header except Order for all categories', async () => {
    await renderComponent();

    for (const header of [
      'Image',
      'Dish',
      'Category',
      'Price',
      'Featured',
      'Active',
      'Aliases',
      'Actions',
    ]) {
      expect(
        screen.getByRole('columnheader', { name: header }),
      ).toBeInTheDocument();
    }

    expect(
      screen.queryByRole('columnheader', { name: 'Order' }),
    ).not.toBeInTheDocument();
  });

  test('Should not render an Order column in the list', async () => {
    await renderComponent();

    expect(
      screen.queryByRole('columnheader', { name: 'Order' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('columnheader', { name: 'Reorder' }),
    ).not.toBeInTheDocument();
  });

  test('Should not render an Order column when a category is selected', async () => {
    await renderComponent('pizza', '1', 'cat_test_0001');

    expect(
      screen.queryByRole('columnheader', { name: 'Order' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^Reorder / }),
    ).not.toBeInTheDocument();
  });

  test('Should render the featured and active switches', async () => {
    await renderComponent();

    expect(screen.getAllByRole('switch')).toHaveLength(4);
    expect(
      screen.getByRole('switch', {
        name: 'Toggle featured for Pepperoni Pizza',
      }),
    ).toBeChecked();
    expect(
      screen.getByRole('switch', {
        name: 'Toggle featured for Classic Burger',
      }),
    ).not.toBeChecked();
    expect(
      screen.getByRole('switch', {
        name: 'Toggle active for Pepperoni Pizza',
      }),
    ).toBeChecked();
    expect(
      screen.getByRole('switch', {
        name: 'Toggle active for Classic Burger',
      }),
    ).not.toBeChecked();
  });

  test('Should render up to three aliases and a +N badge', async () => {
    await renderComponent();

    expect(screen.getByText('pepperoni')).toBeInTheDocument();
    expect(screen.getByText('pizza')).toBeInTheDocument();
    expect(screen.getByText('pepperoni-pie')).toBeInTheDocument();
    expect(screen.queryByText('pie')).not.toBeInTheDocument();
    expect(screen.getByLabelText('1 more aliases')).toHaveTextContent('+1');
  });

  test('Should render a dash when a dish has no aliases', async () => {
    await renderComponent();

    expect(screen.getByText('—')).toBeInTheDocument();
  });

  test('Should render the dish image as a link to the details page', async () => {
    await renderComponent();

    expect(
      screen.getByRole('link', { name: 'View Pepperoni Pizza' }),
    ).toHaveAttribute('href', '/admin/dishes/dish_test_0001');
    expect(
      screen.getByRole('link', { name: 'View Classic Burger' }),
    ).toHaveAttribute('href', '/admin/dishes/dish_test_0002');
  });

  test('Should render a placeholder when a dish has no image', async () => {
    mockFetchDishesAction.mockResolvedValue({
      ...defaultResponse,
      dishes: [{ ...dishesMock[0], imageUrl: null }],
      total: 1,
    });

    await renderComponent();

    expect(
      screen.queryByAltText('Pepperoni Pizza'),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('No image')).toBeInTheDocument();
  });

  test('Should render the row actions', async () => {
    await renderComponent();

    expect(screen.getAllByTestId('show-dish')).toHaveLength(2);
    expect(screen.getAllByTestId('edit-dish')).toHaveLength(2);
    expect(screen.getAllByTestId('delete-dish')).toHaveLength(2);
  });

  test('Should hide the pagination when there is a single page', async () => {
    await renderComponent();

    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  test('Should render the pagination when there are multiple pages', async () => {
    mockFetchDishesAction.mockResolvedValue({
      ...defaultResponse,
      total: 24,
      pagination: { currentPage: 1, totalPages: 2 },
    });

    await renderComponent();

    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });

  test('Should render the results summary and the per-page selector', async () => {
    await renderComponent();

    expect(screen.getByText('Showing 1–2 of 2 dishes')).toBeInTheDocument();
    expect(screen.getByLabelText('Dishes per page')).toBeInTheDocument();
  });

  test('Should render a summary for the current page', async () => {
    mockFetchDishesAction.mockResolvedValue({
      ...defaultResponse,
      total: 24,
      pagination: { currentPage: 2, totalPages: 3 },
    });

    await renderComponent('', '2', '', '', '8');

    expect(screen.getByText('Showing 9–16 of 24 dishes')).toBeInTheDocument();
  });

  test('Should pluralize the summary for a single dish', async () => {
    mockFetchDishesAction.mockResolvedValue({
      ...defaultResponse,
      dishes: [dishesMock[0]],
      total: 1,
    });

    await renderComponent();

    expect(screen.getByText('Showing 1 of 1 dish')).toBeInTheDocument();
  });

  test('Should forward the search term without a page for the first page', async () => {
    await renderComponent('pizza', '1');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 8,
    });
  });

  test('Should forward the page when it is greater than one', async () => {
    await renderComponent('pizza', '3');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 8,
      page: 3,
    });
  });

  test('Should ignore invalid page values', async () => {
    await renderComponent('', 'not-a-number');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 8,
    });
  });

  test('Should forward the category filter', async () => {
    await renderComponent('pizza', '1', 'cat_test_0001');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 8,
      categoryId: 'cat_test_0001',
    });
  });

  test('Should convert the featured string into a boolean', async () => {
    await renderComponent('pizza', '1', '', 'true');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 8,
      featured: true,
    });
  });

  test('Should forward a false featured filter', async () => {
    await renderComponent('pizza', '1', '', 'false');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 8,
      featured: false,
    });
  });

  test('Should ignore an invalid featured filter', async () => {
    await renderComponent('pizza', '1', '', 'maybe');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 8,
    });
  });

  test('Should forward a valid per-page value', async () => {
    await renderComponent('pizza', '1', 'cat_test_0001', '', '12');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 12,
      categoryId: 'cat_test_0001',
    });
  });

  test('Should fall back to the default page size for invalid values', async () => {
    await renderComponent('pizza', '1', '', '', '1000');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 8,
    });
  });

  test('Should reject page sizes that only apply to the all-categories view', async () => {
    await renderComponent('pizza', '1', 'cat_test_0001', '', '50');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 8,
      categoryId: 'cat_test_0001',
    });
  });

  test('Should forward the all page size', async () => {
    mockFetchDishesAction.mockResolvedValue({
      ...defaultResponse,
      total: 24,
      pagination: null,
    });

    await renderComponent('pizza', '1', '', '', 'all');

    expect(mockFetchDishesAction).toHaveBeenCalledWith({
      searchTerm: 'pizza',
      take: 'all',
    });
    expect(screen.getByText('Showing 1–24 of 24 dishes')).toBeInTheDocument();
    expect(screen.getByLabelText('Dishes per page')).toBeInTheDocument();
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  test('Should render an empty state when there are no dishes', async () => {
    mockFetchDishesAction.mockResolvedValue({
      ...defaultResponse,
      dishes: [],
    });

    await renderComponent();

    expect(screen.getByText('No dishes found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  test('Should render an empty state when the request fails', async () => {
    mockFetchDishesAction.mockResolvedValue({
      ok: false,
      message: 'Dishes could not be fetched',
      dishes: null,
      pagination: null,
    });

    await renderComponent();

    expect(screen.getByText('No dishes found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  test('Should load the full category and show drag handles in reorder mode', async () => {
    await renderComponent('', '1', 'cat_test_0001');

    expect(mockFetchCategoryDishesAction).toHaveBeenCalledWith('cat_test_0001');
    expect(mockFetchDishesAction).not.toHaveBeenCalled();
    expect(
      screen.getByRole('columnheader', { name: 'Reorder' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('columnheader', { name: 'Order' }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Reorder / })).toHaveLength(2);
    expect(
      screen.queryByLabelText('Dishes per page'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/showing/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reorder Pepperoni Pizza' }))
      .toBeInTheDocument();
    expect(screen.getAllByRole('switch')).toHaveLength(4);
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  test('Should not show drag handles in the paginated list', async () => {
    await renderComponent();

    expect(
      screen.queryByRole('button', { name: /^Reorder / }),
    ).not.toBeInTheDocument();
  });

  test('Should not reorder while a search is active', async () => {
    await renderComponent('pizza', '1', 'cat_test_0001');

    expect(mockFetchDishesAction).toHaveBeenCalled();
    expect(mockFetchCategoryDishesAction).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('button', { name: /^Reorder / }),
    ).not.toBeInTheDocument();
  });
});
