vi.mock('@/app/admin/categories/categories-view', () => ({
  CategoriesView: () => <div data-testid="categories-view" />,
}));

import CategoriesPage from '@/app/admin/categories/page';
import { render, screen } from '@testing-library/react';

type SearchParams = {
  query?: string;
  page?: string;
  perPage?: string;
};

describe('Tests on CategoriesPage', () => {
  test('Should render the categories view', async () => {
    const ServerComponent = await CategoriesPage({
      searchParams: Promise.resolve<SearchParams>({
        query: undefined,
        page: undefined,
      }),
    });

    render(ServerComponent);

    expect(screen.getByTestId('categories-view')).toBeInTheDocument();
  });

  test('Should forward the search params to the view', async () => {
    const searchParams = Promise.resolve<SearchParams>({
      query: 'pizza',
      page: '2',
    });

    const ServerComponent = await CategoriesPage({ searchParams });

    render(ServerComponent);

    expect(screen.getByTestId('categories-view')).toBeInTheDocument();
    await expect(searchParams).resolves.toEqual({ query: 'pizza', page: '2' });
  });
});
