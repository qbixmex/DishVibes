import { use, act } from 'react';

const shouldSuspend = vi.hoisted(() => ({ value: false }));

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
  CategoriesTable: () => {
    if (shouldSuspend.value) {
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
};

const renderComponent = async () => {
  const ServerComponent = await CategoriesView({
    searchParams: Promise.resolve<SearchParams>({
      query: undefined,
      page: undefined,
    }),
  });

  return ServerComponent;
};

describe('Tests on CategoriesView', () => {
  beforeEach(() => {
    shouldSuspend.value = false;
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
    shouldSuspend.value = true;

    const ServerComponent = await renderComponent();

    await act(() => render(ServerComponent));

    expect(screen.getByTestId('categories-table-skeleton')).toBeInTheDocument();
  });
});
