const mocks = vi.hoisted(() => ({
  fetchDishAction: vi.fn(),
  fetchCategoryAction: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  redirect: mocks.redirect,
}));

vi.mock('@/app/admin/dishes/(actions)', () => ({
  fetchDishAction: mocks.fetchDishAction,
  deleteUploadedDishImageAction: vi.fn(),
  removeDishImageAction: vi.fn(),
}));

vi.mock('@/app/admin/categories/(actions)', () => ({
  fetchCategoryAction: mocks.fetchCategoryAction,
}));

import { DishDetailsView } from '@/app/admin/dishes/[id]/dish-details-view';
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

const renderComponent = async (id = dish.id) => {
  const ServerComponent = await DishDetailsView({
    params: Promise.resolve({ id }),
  });

  return render(ServerComponent);
};

describe('Tests on DishDetailsView', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.fetchDishAction.mockResolvedValue({
      ok: true,
      message: 'Dish fetched successfully',
      dish,
    });

    mocks.fetchCategoryAction.mockResolvedValue({
      ok: true,
      message: 'Category fetched successfully',
      category: {
        id: 'cat_test_0001',
        name: 'Pizza',
        slug: 'pizza',
        aliases: [],
        icon: 'Pizza',
        sortOrder: 1,
        createdAt: new Date('2025-01-01T10:00:00.000Z'),
        updatedAt: new Date('2025-01-01T10:00:00.000Z'),
      },
    });

    mocks.redirect.mockImplementation((url: string) => {
      throw new Error(`NEXT_REDIRECT:${url}`);
    });
  });

  test('Should fetch the dish by id and render its fields', async () => {
    await renderComponent();

    expect(mocks.fetchDishAction).toHaveBeenCalledWith(dish.id);
    expect(mocks.fetchCategoryAction).toHaveBeenCalledWith(dish.categoryId);

    expect(screen.getByText('Dish details')).toBeInTheDocument();
    expect(screen.getByText('Pepperoni Pizza')).toBeInTheDocument();
    expect(screen.getByText(dish.slug)).toBeInTheDocument();
    expect(screen.getByText(dish.description)).toBeInTheDocument();
    expect(screen.getByText('$12.95')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  test('Should render the category name, badges and aliases', async () => {
    await renderComponent();

    expect(screen.getByText('Pizza')).toBeInTheDocument();
    expect(screen.getByText('featured')).toBeInTheDocument();
    expect(screen.getByText('active')).toBeInTheDocument();
    expect(screen.getByText('pepperoni')).toBeInTheDocument();
    expect(screen.getByText('pizza')).toBeInTheDocument();
  });

  test('Should render the dish image and the edit link', async () => {
    await renderComponent();

    expect(screen.getByAltText(dish.name)).toBeInTheDocument();
    expect(
      decodeURIComponent(
        screen.getByAltText(dish.name).getAttribute('src') ?? '',
      ),
    ).toContain(dish.imageUrl);
    expect(
      screen.getByRole('link', { name: 'Edit dish' }),
    ).toHaveAttribute('href', `/admin/dishes/edit/${dish.id}`);
  });

  test('Should render a placeholder when the dish has no image', async () => {
    mocks.fetchDishAction.mockResolvedValue({
      ok: true,
      message: 'Dish fetched successfully',
      dish: { ...dish, imageUrl: null },
    });

    await renderComponent();

    expect(screen.getByText('No image')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /delete image/i }),
    ).not.toBeInTheDocument();
  });

  test('Should fall back to the category id when the category cannot be fetched', async () => {
    mocks.fetchCategoryAction.mockResolvedValue({
      ok: false,
      message: 'Category not found',
      category: null,
    });

    await renderComponent();

    expect(screen.getByText(dish.categoryId)).toBeInTheDocument();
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
});
