import { act, use } from 'react';

const mocks = vi.hoisted(() => ({
  shouldSuspend: { value: false },
  categoriesTable: vi.fn(),
}));

vi.mock('@/shared/components/search', () => ({
  Search: () => <span data-testid="search" />,
}));

vi.mock('@/shared/components/error-handler', () => ({
  ErrorHandler: () => null,
}));

vi.mock('@/app/admin/categories/(components)/create-category', () => ({
  CreateCategory: () => <span data-testid="create-category" />,
}));

vi.mock('@/app/admin/categories/(components)/categories-table', () => ({
  CategoriesTable: (props: Record<string, unknown>) => {
    mocks.categoriesTable(props);

    if (mocks.shouldSuspend.value) {
      use(new Promise(() => {}));
    }

    return <div data-testid="categories-table" />;
  },
}));

import { CategoriesView } from '@/app/admin/categories/categories-view';
import { render, screen } from '@testing-library/react';

type SearchParams = {
  query?: string;
  page?: string;
  perPage?: string;
};

const renderComponent = async (searchParams: SearchParams = {}) => {
  const ServerComponent = await CategoriesView({
    searchParams: Promise.resolve<SearchParams>(searchParams),
  });

  return ServerComponent;
};

describe('Tests on CategoriesView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.shouldSuspend.value = false;
  });

  test('Should render the page and its children', async () => {
    const ServerComponent = await renderComponent();

    render(ServerComponent);

    expect(screen.getByText('Categories')).toBeInTheDocument();
    expect(screen.getByTestId('search')).toBeInTheDocument();
    expect(screen.getByTestId('create-category')).toBeInTheDocument();
    expect(screen.getByTestId('categories-table')).toBeInTheDocument();
  });

  test('Should render the skeleton while the table is loading', async () => {
    mocks.shouldSuspend.value = true;

    const ServerComponent = await renderComponent();

    await act(() => render(ServerComponent));

    expect(screen.getByTestId('categories-table-skeleton')).toBeInTheDocument();
  });

  test('Should forward the search params to the table', async () => {
    const ServerComponent = await renderComponent({
      query: 'burger',
      page: '2',
      perPage: '24',
    });

    render(ServerComponent);

    expect(mocks.categoriesTable).toHaveBeenCalledWith({
      query: 'burger',
      currentPage: '2',
      perPage: '24',
    });
  });

  test('Should fall back to the default search params', async () => {
    const ServerComponent = await renderComponent();

    render(ServerComponent);

    expect(mocks.categoriesTable).toHaveBeenCalledWith({
      query: '',
      currentPage: '1',
      perPage: '',
    });
  });

  test('Should explain that categories can be reordered within the page or with All', async () => {
    const ServerComponent = await renderComponent();

    render(ServerComponent);

    expect(
      screen.getByText(
        'Drag within this page, or select All to move categories across pages.',
      ),
    ).toBeInTheDocument();
  });

  test('Should explain how to reorder every category with All', async () => {
    const ServerComponent = await renderComponent({ perPage: 'all' });

    render(ServerComponent);

    expect(
      screen.getByText('Drag the handle to reorder the categories.'),
    ).toBeInTheDocument();
  });

  test('Should ask to clear the search before reordering', async () => {
    const ServerComponent = await renderComponent({ query: 'burger' });

    render(ServerComponent);

    expect(
      screen.getByText('Clear the search to reorder the categories.'),
    ).toBeInTheDocument();
  });
});
