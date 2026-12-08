const mocks = vi.hoisted(() => ({
  dishesView: vi.fn(),
}));

vi.mock('@/app/admin/dishes/dishes-view', () => ({
  DishesView: (props: Record<string, unknown>) => {
    mocks.dishesView(props);

    return <div data-testid="dishes-view" />;
  },
}));

import DishesPage from '@/app/admin/dishes/page';
import { render, screen } from '@testing-library/react';

type SearchParams = {
  query?: string;
  page?: string;
  category?: string;
  featured?: string;
};

describe('Tests on DishesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should render the dishes view', async () => {
    const ServerComponent = await DishesPage({
      searchParams: Promise.resolve<SearchParams>({
        query: undefined,
        page: undefined,
      }),
    });

    render(ServerComponent);

    expect(screen.getByTestId('dishes-view')).toBeInTheDocument();
  });

  test('Should forward the search params to the view', async () => {
    const searchParams = Promise.resolve<SearchParams>({
      query: 'pizza',
      page: '2',
      category: 'cat_test_0001',
      featured: 'true',
    });

    const ServerComponent = await DishesPage({ searchParams });

    render(ServerComponent);

    expect(screen.getByTestId('dishes-view')).toBeInTheDocument();
    expect(mocks.dishesView).toHaveBeenCalledWith({ searchParams });
    await expect(searchParams).resolves.toEqual({
      query: 'pizza',
      page: '2',
      category: 'cat_test_0001',
      featured: 'true',
    });
  });
});
