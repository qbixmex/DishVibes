const { mockFetchCategoriesCached } = vi.hoisted(() => ({
  mockFetchCategoriesCached: vi.fn(),
}));

vi.mock('@/app/admin/categories/(services)', () => ({
  fetchCategoriesCached: mockFetchCategoriesCached,
}));

import { fetchCategoriesAction } from '@/app/admin/categories/(actions)/fetch-categories.action';
import { categoriesMock } from '../mocks/categories.mock';

const response = {
  ok: true,
  message: 'Categories fetched successfully',
  categories: categoriesMock,
  pagination: {
    currentPage: 1,
    totalPages: 2,
  },
  total: 16,
};

describe('Tests on fetchCategoriesAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchCategoriesCached.mockResolvedValue(response);
  });

  test('Should forward the options to the cached service', async () => {
    const result = await fetchCategoriesAction({
      searchTerm: 'burger',
      page: 2,
      take: 4,
    });

    expect(mockFetchCategoriesCached).toHaveBeenCalledWith({
      searchTerm: 'burger',
      page: 2,
      take: 4,
    });
    expect(result).toEqual(response);
  });

  test('Should forward the all page size', async () => {
    await fetchCategoriesAction({ take: 'all' });

    expect(mockFetchCategoriesCached).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: undefined,
      take: 'all',
    });
  });

  test('Should work without options', async () => {
    const result = await fetchCategoriesAction();

    expect(mockFetchCategoriesCached).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: undefined,
      take: undefined,
    });
    expect(result).toEqual(response);
  });

  test('Should forward a failure result from the service', async () => {
    mockFetchCategoriesCached.mockResolvedValue({
      ok: false,
      message: 'Categories could not be fetched',
      categories: null,
      pagination: null,
      total: null,
    });

    const result = await fetchCategoriesAction();

    expect(result.ok).toBe(false);
    expect(result.categories).toBeNull();
    expect(result.pagination).toBeNull();
  });
});
