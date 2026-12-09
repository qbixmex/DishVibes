import { act, renderHook } from '@testing-library/react';
import type { Dish } from '@/shared/interfaces/dish.interface';
import {
  getEditDishDefaultValues,
  useEditDish,
} from '@/app/admin/dishes/edit/[id]/use-edit-dish';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  updateDishAction: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/app/admin/dishes/(actions)', () => ({
  updateDishAction: mocks.updateDishAction,
}));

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

const validData = getEditDishDefaultValues(dish);

describe('Tests on useEditDish hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.updateDishAction.mockResolvedValue({
      ok: true,
      message: 'Dish updated successfully',
      statusCode: 200,
      dish,
    });
  });

  test('Should initialize the form with the dish values', () => {
    const { result } = renderHook(() => useEditDish(dish));

    expect(result.current.form.getValues()).toEqual(
      getEditDishDefaultValues(dish),
    );
    expect(result.current.form.getValues()).toEqual({
      name: dish.name,
      slug: dish.slug,
      description: dish.description,
      imageUrl: dish.imageUrl,
      price: dish.price,
      categoryId: dish.categoryId,
      featured: dish.featured,
      isActive: dish.isActive,
      aliases: dish.aliases,
      sortOrder: dish.sortOrder,
    });
  });

  test('Should send the form data and the dish id when submitting', async () => {
    const { result } = renderHook(() => useEditDish(dish));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(mocks.updateDishAction).toHaveBeenCalledTimes(1);

    const [formData, dishId] = mocks.updateDishAction.mock.calls[0];

    expect(dishId).toBe(dish.id);
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get('name')).toBe(dish.name);
    expect(formData.get('slug')).toBe(dish.slug);
    expect(formData.get('description')).toBe(dish.description);
    expect(formData.get('imageUrl')).toBe(dish.imageUrl);
    expect(formData.get('price')).toBe(String(dish.price));
    expect(formData.get('categoryId')).toBe(dish.categoryId);
    expect(formData.get('featured')).toBe('true');
    expect(formData.get('isActive')).toBe('true');
    expect(formData.get('aliases')).toBe(JSON.stringify(dish.aliases));
    expect(formData.get('sortOrder')).toBe(String(dish.sortOrder));
  });

  test('Should show a success toast and navigate on success', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useEditDish(dish));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.success).toHaveBeenCalledWith('Dish updated successfully');
    expect(mocks.replace).toHaveBeenCalledWith('/admin/dishes');
  });

  test('Should show an error toast and not navigate on failure', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useEditDish(dish));

    mocks.updateDishAction.mockResolvedValue({
      ok: false,
      message: 'A dish with this slug already exists',
      dish: null,
    });

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith(
      'A dish with this slug already exists',
    );
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  test('Should show a generic error toast when the action throws', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useEditDish(dish));

    mocks.updateDishAction.mockRejectedValue(new Error('network down'));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith('The dish could not be updated');
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
