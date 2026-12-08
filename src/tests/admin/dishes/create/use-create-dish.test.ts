import { act, renderHook } from '@testing-library/react';
import {
  getCreateDishDefaultValues,
  useCreateDish,
} from '@/app/admin/dishes/create/use-create-dish';
import type { CreateDishValues } from '@/shared/schemas';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  createDishAction: vi.fn(),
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
  createDishAction: mocks.createDishAction,
}));


const validData: CreateDishValues = {
  name: 'Pepperoni Pizza',
  slug: 'pepperoni-pizza',
  description: 'Mozzarella cheese, pepperoni and our signature tomato sauce.',
  imageUrl: 'https://res.cloudinary.com/demo/image/upload/pizza.jpg',
  price: 12.95,
  categoryId: 'cat_test_0001',
  featured: true,
  isActive: false,
  aliases: ['pepperoni', 'pizza'],
  sortOrder: 5,
};

describe('Tests on useCreateDish hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.createDishAction.mockResolvedValue({
      ok: true,
      message: 'Dish created successfully',
      statusCode: 201,
      dish: null,
    });
  });

  test('Should initialize the form with the default values', () => {
    const { result } = renderHook(() => useCreateDish());

    expect(result.current.form.getValues()).toEqual({
      name: '',
      slug: '',
      description: '',
      imageUrl: '',
      price: 0,
      categoryId: '',
      featured: false,
      isActive: true,
      aliases: [],
      sortOrder: 1,
    });
    expect(result.current.form.getValues()).toEqual(
      getCreateDishDefaultValues(),
    );
  });

  test('Should send every field as form data when submitting', async () => {
    const { result } = renderHook(() => useCreateDish());

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(mocks.createDishAction).toHaveBeenCalledTimes(1);

    const formData = mocks.createDishAction.mock.calls[0][0];

    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get('name')).toBe(validData.name);
    expect(formData.get('slug')).toBe(validData.slug);
    expect(formData.get('description')).toBe(validData.description);
    expect(formData.get('imageUrl')).toBe(validData.imageUrl);
    expect(formData.get('price')).toBe(String(validData.price));
    expect(formData.get('categoryId')).toBe(validData.categoryId);
    expect(formData.get('featured')).toBe('true');
    expect(formData.get('isActive')).toBe('false');
    expect(formData.get('aliases')).toBe(JSON.stringify(validData.aliases));
    expect(formData.get('sortOrder')).toBe(String(validData.sortOrder));
  });

  test('Should show a success toast, reset the form and navigate on success', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useCreateDish());

    act(() => {
      result.current.form.setValue('name', 'Pizza');
    });

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.success).toHaveBeenCalledWith('Dish created successfully');
    expect(mocks.replace).toHaveBeenCalledWith('/admin/dishes');
    expect(result.current.form.getValues()).toEqual(
      getCreateDishDefaultValues(),
    );
  });

  test('Should show an error toast and keep the values on failure', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useCreateDish());

    mocks.createDishAction.mockResolvedValue({
      ok: false,
      message: 'A dish with this name already exists',
      dish: null,
    });

    act(() => {
      result.current.form.setValue('name', 'Pizza');
    });

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith(
      'A dish with this name already exists',
    );
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(result.current.form.getValues('name')).toBe('Pizza');
  });

  test('Should show a generic error toast when the action throws', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useCreateDish());

    mocks.createDishAction.mockRejectedValue(new Error('network down'));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith('The dish could not be created');
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
