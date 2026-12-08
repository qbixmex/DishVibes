const mocks = vi.hoisted(() => ({
  fetchDishAction: vi.fn(),
  fetchDishCategoryOptions: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  redirect: mocks.redirect,
}));

vi.mock('@/app/admin/dishes/(actions)', () => ({
  fetchDishAction: mocks.fetchDishAction,
  fetchNextDishSortOrderAction: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  fetchDishCategoryOptions: mocks.fetchDishCategoryOptions,
}));

vi.mock('@/app/admin/dishes/edit/[id]/edit-dish-form', () => ({
  EditDishForm: ({ dish }: { dish: { id: string } }) => (
    <div data-testid="edit-dish-form" data-dish-id={dish?.id} />
  ),
}));

import { EditDishView } from '@/app/admin/dishes/edit/[id]/edit-dish-view';
import type { Dish } from '@/shared/interfaces/dish.interface';
import { render, screen } from '@testing-library/react';

const dish: Dish = {
  id: 'dish_test_0001',
  name: 'Pepperoni Pizza',
  slug: 'pepperoni-pizza',
  description: 'Mozzarella cheese, pepperoni and our signature tomato sauce.',
  imageUrl: 'https://res.cloudinary.com/demo/image/upload/pizza.jpg',
  price: 12.95,
  featured: true,
  isActive: true,
  aliases: ['pepperoni', 'pizza'],
  sortOrder: 3,
  categoryId: 'cat_test_0001',
  createdAt: new Date('2025-01-01T10:00:00.000Z'),
  updatedAt: new Date('2025-02-01T10:00:00.000Z'),
};

const renderComponent = async () => {
  const ServerComponent = await EditDishView({
    params: Promise.resolve({ id: dish.id }),
  });

  return render(ServerComponent);
};

describe('Tests on EditDishView', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.fetchDishAction.mockResolvedValue({
      ok: true,
      message: 'Dish fetched successfully',
      dish,
    });

    mocks.fetchDishCategoryOptions.mockResolvedValue([
      { id: 'cat_test_0001', name: 'Pizza', slug: 'pizza' },
    ]);

    mocks.redirect.mockImplementation((url: string) => {
      throw new Error(`NEXT_REDIRECT:${url}`);
    });
  });

  test('Should fetch the dish by id and render the form', async () => {
    await renderComponent();

    expect(mocks.fetchDishAction).toHaveBeenCalledWith(dish.id);
    expect(mocks.fetchDishCategoryOptions).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('edit-dish-form')).toBeInTheDocument();
    expect(screen.getByTestId('edit-dish-form')).toHaveAttribute(
      'data-dish-id',
      dish.id,
    );
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  test('Should redirect to the list with the encoded error when the dish is missing', async () => {
    mocks.fetchDishAction.mockResolvedValue({
      ok: false,
      message: 'Dish not found',
      dish: null,
    });

    await expect(renderComponent()).rejects.toThrow('NEXT_REDIRECT');

    expect(mocks.redirect).toHaveBeenCalledWith(
      '/admin/dishes?error=Dish%20not%20found',
    );
  });

  test('Should redirect when the response is not ok even with a dish', async () => {
    mocks.fetchDishAction.mockResolvedValue({
      ok: false,
      message: 'Dish could not be fetched',
      dish,
    });

    await expect(renderComponent()).rejects.toThrow('NEXT_REDIRECT');

    expect(mocks.redirect).toHaveBeenCalledWith(
      '/admin/dishes?error=Dish%20could%20not%20be%20fetched',
    );
  });
});
