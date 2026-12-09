const { mockFindCategories } = vi.hoisted(() => ({
  mockFindCategories: vi.fn(),
}));

vi.mock('@/app/admin/categories/(services)/categories.repository', () => ({
  findCategories: mockFindCategories,
  CATEGORIES_PER_PAGE: 12,
}));

import { fetchCategoriesApi } from '@/app/admin/categories/(services)/fetch-categories.api';
import { categoriesMock } from '../mocks/categories.mock';

const pageResult = {
  categories: categoriesMock,
  currentPage: 1,
  totalPages: 2,
  total: 16,
};

describe('Tests on fetchCategoriesApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindCategories.mockResolvedValue(pageResult);
  });

  test('Should return the categories and pagination on success', async () => {
    const result = await fetchCategoriesApi({ page: 1 });

    expect(mockFindCategories).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: 1,
      take: 12,
    });
    expect(result.ok).toBe(true);
    expect(result.message).toBe('Categories fetched successfully');
    expect(result.categories).toEqual(categoriesMock);
    expect(result.pagination).toEqual({ currentPage: 1, totalPages: 2 });
    expect(result.total).toBe(16);
  });

  test('Should forward the search term and take values', async () => {
    await fetchCategoriesApi({ searchTerm: 'burger', page: 2, take: 4 });

    expect(mockFindCategories).toHaveBeenCalledWith({
      searchTerm: 'burger',
      page: 2,
      take: 4,
    });
  });

  test('Should accept the all page size', async () => {
    const result = await fetchCategoriesApi({ take: 'all' });

    expect(mockFindCategories).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: undefined,
      take: 'all',
    });
    expect(result.ok).toBe(true);
    expect(result.total).toBe(16);
  });

  test('Should reject non positive page values', async () => {
    const result = await fetchCategoriesApi({ page: 0 });

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Page and take must be positive integers');
    expect(result.categories).toBeNull();
    expect(result.pagination).toBeNull();
    expect(result.total).toBeNull();
    expect(mockFindCategories).not.toHaveBeenCalled();
  });

  test('Should reject decimal and negative values', async () => {
    for (const options of [{ page: 1.5 }, { take: -1 }, { take: 3.7 }]) {
      const result = await fetchCategoriesApi(options);

      expect(result.ok).toBe(false);
      expect(result.message).toBe('Page and take must be positive integers');
      expect(result.total).toBeNull();
    }

    expect(mockFindCategories).not.toHaveBeenCalled();
  });

  test('Should return a generic error when the repository fails', async () => {
    mockFindCategories.mockRejectedValue(new Error('connection lost'));

    const result = await fetchCategoriesApi();

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Categories could not be fetched');
    expect(result.categories).toBeNull();
    expect(result.pagination).toBeNull();
    expect(result.total).toBeNull();
  });
});
