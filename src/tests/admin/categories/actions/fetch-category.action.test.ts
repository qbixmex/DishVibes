const { mockFetchCategoryCached } = vi.hoisted(() => ({
  mockFetchCategoryCached: vi.fn(),
}));

vi.mock('@/app/admin/categories/(services)', () => ({
  fetchCategoryCached: mockFetchCategoryCached,
}));

import { fetchCategoryAction } from '@/app/admin/categories/(actions)/fetch-category.action';
import { categoriesMock } from '../mocks/categories.mock';

const category = categoriesMock[0];

describe('Tests on fetchCategoryAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchCategoryCached.mockResolvedValue({
      ok: true,
      message: 'Category fetched successfully',
      category,
    });
  });

  test('Should fetch a category by id', async () => {
    const response = await fetchCategoryAction(category.id);

    expect(mockFetchCategoryCached).toHaveBeenCalledWith({ id: category.id });
    expect(response.ok).toBe(true);
    expect(response.category).toEqual(category);
  });

  test('Should forward a failure result from the service', async () => {
    mockFetchCategoryCached.mockResolvedValue({
      ok: false,
      message: 'Category with id "missing" was not found',
      category: null,
    });

    const response = await fetchCategoryAction('missing');

    expect(response.ok).toBe(false);
    expect(response.category).toBeNull();
    expect(response.message).toContain('missing');
  });
});
