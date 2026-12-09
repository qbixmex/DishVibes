import { act, renderHook } from '@testing-library/react';
import {
  getCreateCategoryDefaultValues,
  useCreateCategory,
} from '@/app/admin/categories/create/use-create-category';
import { DEFAULT_CATEGORY_ICON } from '@/shared/constants/category-icons';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  createCategoryAction: vi.fn(),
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
  createCategoryAction: mocks.createCategoryAction,
}));

const defaultSortOrder = 5;

const validData = {
  name: 'Burgers',
  slug: 'burgers',
  aliases: ['burger', 'patty'],
  icon: 'Hamburger' as const,
  sortOrder: defaultSortOrder,
};

describe('Tests on useCreateCategory hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.createCategoryAction.mockResolvedValue({
      ok: true,
      message: 'Category created successfully',
      statusCode: 201,
      category: null,
    });
  });

  test('Should initialize the form with the default values', () => {
    const { result } = renderHook(() => useCreateCategory(defaultSortOrder));

    expect(result.current.form.getValues()).toEqual({
      name: '',
      slug: '',
      aliases: [],
      icon: DEFAULT_CATEGORY_ICON,
      sortOrder: defaultSortOrder,
    });
    expect(result.current.form.getValues()).toEqual(
      getCreateCategoryDefaultValues(defaultSortOrder),
    );
  });

  test('Should send every field as form data when submitting', async () => {
    const { result } = renderHook(() => useCreateCategory(defaultSortOrder));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(mocks.createCategoryAction).toHaveBeenCalledTimes(1);

    const formData = mocks.createCategoryAction.mock.calls[0][0];

    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get('name')).toBe(validData.name);
    expect(formData.get('slug')).toBe(validData.slug);
    expect(formData.get('aliases')).toBe(JSON.stringify(validData.aliases));
    expect(formData.get('icon')).toBe(validData.icon);
    expect(formData.get('sortOrder')).toBe(String(validData.sortOrder));
  });

  test('Should show a success toast, reset the form and navigate on success', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useCreateCategory(defaultSortOrder));

    act(() => {
      result.current.form.setValue('name', 'Pizza');
    });

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.success).toHaveBeenCalledWith('Category created successfully');
    expect(mocks.replace).toHaveBeenCalledWith('/admin/categories');
    expect(result.current.form.getValues()).toEqual(
      getCreateCategoryDefaultValues(defaultSortOrder),
    );
  });

  test('Should show an error toast and keep the values on failure', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useCreateCategory(defaultSortOrder));

    mocks.createCategoryAction.mockResolvedValue({
      ok: false,
      message: 'A category with this name already exists',
      category: null,
    });

    act(() => {
      result.current.form.setValue('name', 'Pizza');
    });

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith(
      'A category with this name already exists',
    );
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(result.current.form.getValues('name')).toBe('Pizza');
  });

  test('Should show a generic error toast when the action throws', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useCreateCategory(defaultSortOrder));

    mocks.createCategoryAction.mockRejectedValue(new Error('network down'));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith(
      'The category could not be created',
    );
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
