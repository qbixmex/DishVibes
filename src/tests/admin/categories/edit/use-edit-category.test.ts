import { act, renderHook } from '@testing-library/react';
import { categoriesMock } from '../mocks/categories.mock';
import {
  getEditCategoryDefaultValues,
  useEditCategory,
} from '@/app/admin/categories/edit/[id]/use-edit-category';
import { DEFAULT_CATEGORY_ICON } from '@/shared/constants/category-icons';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  updateCategoryAction: vi.fn(),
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

vi.mock('@/app/admin/categories/(actions)', () => ({
  updateCategoryAction: mocks.updateCategoryAction,
}));

const category = categoriesMock[0];

const validData = getEditCategoryDefaultValues(category);

describe('Tests on useEditCategory hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.updateCategoryAction.mockResolvedValue({
      ok: true,
      message: 'Category updated successfully',
      statusCode: 200,
      category,
    });
  });

  test('Should initialize the form with the category values', () => {
    const { result } = renderHook(() => useEditCategory(category));

    expect(result.current.form.getValues()).toEqual(
      getEditCategoryDefaultValues(category),
    );
    expect(result.current.form.getValues()).toEqual({
      name: category.name,
      slug: category.slug,
      aliases: category.aliases,
      icon: category.icon,
      sortOrder: category.sortOrder,
    });
  });

  test('Should fall back to the default icon when the stored one is unknown', () => {
    const defaultValues = getEditCategoryDefaultValues({
      ...category,
      icon: 'NotAnIcon',
    });

    expect(defaultValues.icon).toBe(DEFAULT_CATEGORY_ICON);
  });

  test('Should send the form data and the category id when submitting', async () => {
    const { result } = renderHook(() => useEditCategory(category));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(mocks.updateCategoryAction).toHaveBeenCalledTimes(1);

    const [formData, categoryId] = mocks.updateCategoryAction.mock.calls[0];

    expect(categoryId).toBe(category.id);
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get('name')).toBe(category.name);
    expect(formData.get('slug')).toBe(category.slug);
    expect(formData.get('aliases')).toBe(JSON.stringify(category.aliases));
    expect(formData.get('icon')).toBe(category.icon);
    expect(formData.get('sortOrder')).toBe(String(category.sortOrder));
  });

  test('Should show a success toast and navigate on success', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useEditCategory(category));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.success).toHaveBeenCalledWith('Category updated successfully');
    expect(mocks.replace).toHaveBeenCalledWith('/admin/categories');
  });

  test('Should show an error toast and not navigate on failure', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useEditCategory(category));

    mocks.updateCategoryAction.mockResolvedValue({
      ok: false,
      message: 'A category with this slug already exists',
      category: null,
    });

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith(
      'A category with this slug already exists',
    );
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  test('Should show a generic error toast when the action throws', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useEditCategory(category));

    mocks.updateCategoryAction.mockRejectedValue(new Error('network down'));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith(
      'The category could not be updated',
    );
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
