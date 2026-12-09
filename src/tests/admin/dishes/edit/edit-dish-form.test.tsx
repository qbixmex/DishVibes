const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  back: vi.fn(),
  updateDishAction: vi.fn(),
  uploadDishImageAction: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace, back: mocks.back }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/app/admin/dishes/(actions)', () => ({
  updateDishAction: mocks.updateDishAction,
  uploadDishImageAction: mocks.uploadDishImageAction,
  deleteUploadedDishImageAction: vi.fn(),
  removeDishImageAction: vi.fn(),
  fetchNextDishSortOrderAction: vi.fn(),
}));

import { EditDishForm } from '@/app/admin/dishes/edit/[id]/edit-dish-form';
import type { DishCategoryOption } from '@/app/admin/dishes/(services)';
import type { Dish } from '@/shared/interfaces/dish.interface';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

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

const categoryOptions: DishCategoryOption[] = [
  { id: 'cat_test_0001', name: 'Pizza', slug: 'pizza' },
  { id: 'cat_test_0002', name: 'Burgers', slug: 'burgers' },
];

const renderComponent = () => {
  const user = userEvent.setup();

  render(<EditDishForm dish={dish} categoryOptions={categoryOptions} />);

  return { user };
};

describe('Tests on EditDishForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should prefill the form with the dish values', () => {
    renderComponent();

    expect(screen.getByLabelText(/^name/i)).toHaveValue(dish.name);
    expect(screen.getByLabelText(/^slug/i)).toHaveValue(dish.slug);
    expect(screen.getByLabelText(/^description/i)).toHaveValue(
      dish.description,
    );
    expect(screen.getByLabelText(/^price/i)).toHaveValue(dish.price);
    expect(screen.getByLabelText(/^category/i)).toHaveValue(dish.categoryId);
    expect(screen.getByLabelText(/^sort order/i)).toHaveValue(dish.sortOrder);
  });

  test('Should render the aliases and the image preview', () => {
    renderComponent();

    expect(screen.getByText('pepperoni')).toBeInTheDocument();
    expect(screen.getByText('pizza')).toBeInTheDocument();
    expect(
      decodeURIComponent(
        screen.getByAltText('Dish preview').getAttribute('src') ?? '',
      ),
    ).toContain(dish.imageUrl);
  });

  test('Should render the update button', () => {
    renderComponent();

    expect(
      screen.getByRole('button', { name: /^update$/i }),
    ).toBeInTheDocument();
  });

  test('Should navigate back when cancelling', async () => {
    const { user } = renderComponent();

    await user.click(screen.getByRole('button', { name: /^cancel$/i }));

    expect(mocks.back).toHaveBeenCalledTimes(1);
  });

  test('Should submit the updated values', async () => {
    mocks.updateDishAction.mockResolvedValue({
      ok: true,
      message: 'Dish updated successfully',
      dish,
    });

    const { user } = renderComponent();

    await user.click(screen.getByRole('button', { name: /^update$/i }));

    expect(mocks.updateDishAction).toHaveBeenCalledTimes(1);

    const [formData, dishId] = mocks.updateDishAction.mock.calls[0];

    expect(dishId).toBe(dish.id);
    expect(formData.get('name')).toBe(dish.name);
    expect(formData.get('price')).toBe(String(dish.price));
    expect(formData.get('categoryId')).toBe(dish.categoryId);
  });
});
