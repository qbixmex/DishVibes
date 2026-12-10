const { mockFetchPublicDishCatalog } = vi.hoisted(() => ({
  mockFetchPublicDishCatalog: vi.fn(),
}));

vi.mock('@/app/(public)/(services)', () => ({
  fetchPublicDishCatalog: mockFetchPublicDishCatalog,
}));

import { DishesGrid } from '@/app/(public)/(home)/dishes-section/dishes-grid';
import { dishes } from '@/shared/data/all-dishes';
import { render, screen } from '@testing-library/react';

const categoryId = dishes[0].categoryId;
const featuredDishes = dishes.filter((dish) => dish.featured).slice(0, 4);
const categoryDishes = dishes
  .filter((dish) => dish.categoryId === categoryId)
  .slice(0, 4);

describe('Test on <DishesGrid /> component', () => {
  beforeEach(() => {
    mockFetchPublicDishCatalog.mockResolvedValue(dishes);
  });

  const renderComponent = async (selectedCategoryId: string | null) => {
    const view = await DishesGrid({ categoryId: selectedCategoryId });

    render(view);
  };

  test('Should request the active dish catalog', async () => {
    await renderComponent(null);

    expect(mockFetchPublicDishCatalog).toHaveBeenCalledTimes(1);
  });

  test('Should render the heading and one item per featured dish', async () => {
    await renderComponent(null);

    expect(
      screen.getByRole('heading', { name: /main dishes/i }),
    ).toBeVisible();

    const dishHeadings = screen.getAllByRole('heading', { level: 3 });

    expect(dishHeadings).toHaveLength(featuredDishes.length);

    const hrefs = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));

    for (const dish of featuredDishes) {
      expect(hrefs).toContain(`/menu/${dish.slug}`);
    }
  });

  test('Should ignore non-featured dishes when no category is selected', async () => {
    await renderComponent(null);

    const regularDish = dishes.find((dish) => !dish.featured);

    if (!regularDish) throw new Error('No regular dish found');

    expect(screen.queryByText(regularDish.name)).not.toBeInTheDocument();
  });

  test('Should only render the dishes of the selected category', async () => {
    await renderComponent(categoryId);

    const dishHeadings = screen.getAllByRole('heading', { level: 3 });

    expect(dishHeadings).toHaveLength(categoryDishes.length);

    const hrefs = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));

    for (const dish of categoryDishes) {
      expect(hrefs).toContain(`/menu/${dish.slug}`);
    }
  });

  test('Should render an empty grid when the category has no dishes', async () => {
    await renderComponent('unknown-category');

    expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
  });
});
