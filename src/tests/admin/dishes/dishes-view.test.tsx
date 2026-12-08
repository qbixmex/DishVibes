import { act, use } from 'react';

const mocks = vi.hoisted(() => ({
  shouldSuspend: { value: false },
  dishesTable: vi.fn(),
  fetchDishCategoryOptions: vi.fn(),
}));

vi.mock('@/shared/components/search', () => ({
  Search: () => <span data-testid="search" />,
}));

vi.mock('@/shared/components/error-handler', () => ({
  ErrorHandler: () => null,
}));

vi.mock('@/app/admin/dishes/(components)/create-dish', () => ({
  CreateDish: () => <span data-testid="create-dish" />,
}));

vi.mock('@/app/admin/dishes/(components)/dish-filters', () => ({
  DishFilters: () => <span data-testid="dish-filters" />,
}));

vi.mock('@/app/admin/dishes/(components)/dishes-table', () => ({
  DishesTable: (props: Record<string, unknown>) => {
    mocks.dishesTable(props);

    if (mocks.shouldSuspend.value) {
      use(new Promise(() => {}));
    }

    return <div data-testid="dishes-table" />;
  },
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  fetchDishCategoryOptions: mocks.fetchDishCategoryOptions,
}));

import { DishesView } from '@/app/admin/dishes/dishes-view';
import { render, screen } from '@testing-library/react';

type SearchParams = {
  query?: string;
  page?: string;
  category?: string;
  featured?: string;
  perPage?: string;
};

const renderComponent = async (searchParams: SearchParams = {}) => {
  const ServerComponent = await DishesView({
    searchParams: Promise.resolve<SearchParams>(searchParams),
  });

  return ServerComponent;
};

describe('Tests on DishesView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.shouldSuspend.value = false;
    mocks.fetchDishCategoryOptions.mockResolvedValue([
      { id: 'cat_test_0001', name: 'Pizza', slug: 'pizza' },
    ]);
  });

  test('Should render the page and its children', async () => {
    const ServerComponent = await renderComponent();

    render(ServerComponent);

    expect(screen.getByText('Dishes')).toBeInTheDocument();
    expect(screen.getByTestId('search')).toBeInTheDocument();
    expect(screen.getByTestId('create-dish')).toBeInTheDocument();
    expect(screen.getByTestId('dish-filters')).toBeInTheDocument();
    expect(screen.getByTestId('dishes-table')).toBeInTheDocument();
  });

  test('Should render the skeleton while the table is loading', async () => {
    mocks.shouldSuspend.value = true;

    const ServerComponent = await renderComponent();

    await act(() => render(ServerComponent));

    expect(screen.getByTestId('dishes-table-skeleton')).toBeInTheDocument();
  });

  test('Should forward the search params to the table', async () => {
    const ServerComponent = await renderComponent({
      query: 'pizza',
      page: '2',
      category: 'cat_test_0001',
      featured: 'true',
      perPage: '24',
    });

    render(ServerComponent);

    expect(mocks.dishesTable).toHaveBeenCalledWith({
      query: 'pizza',
      currentPage: '2',
      category: 'cat_test_0001',
      featured: 'true',
      perPage: '24',
    });
  });

  test('Should fall back to the default search params', async () => {
    const ServerComponent = await renderComponent();

    render(ServerComponent);

    expect(mocks.dishesTable).toHaveBeenCalledWith({
      query: '',
      currentPage: '1',
      category: '',
      featured: '',
      perPage: '',
    });
  });

  test('Should not render the per-page selector in the toolbar', async () => {
    const ServerComponent = await renderComponent();

    render(ServerComponent);

    expect(screen.queryByLabelText('Dishes per page')).not.toBeInTheDocument();
  });
});
