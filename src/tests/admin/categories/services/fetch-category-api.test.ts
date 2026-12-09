const { mockFindCategoryById } = vi.hoisted(() => ({
  mockFindCategoryById: vi.fn(),
}));

vi.mock('@/app/admin/categories/(services)/categories.repository', () => ({
  findCategoryById: mockFindCategoryById,
}));

import { fetchCategoryApi } from '@/app/admin/categories/(services)/fetch-category.api';
import { categoriesMock } from '../mocks/categories.mock';

const category = categoriesMock[0];

describe('Tests on fetchCategoryApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindCategoryById.mockResolvedValue(category);
  });

  test('Should return the category when it exists', async () => {
    const result = await fetchCategoryApi(category.id);

    expect(mockFindCategoryById).toHaveBeenCalledWith(category.id);
    expect(result.ok).toBe(true);
    expect(result.message).toBe('Category fetched successfully');
    expect(result.category).toEqual(category);
  });

  test('Should return an error when the category does not exist', async () => {
    mockFindCategoryById.mockResolvedValue(null);

    const result = await fetchCategoryApi('missing');

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Category with id "missing" was not found');
    expect(result.category).toBeNull();
  });

  test('Should return a generic error when the repository fails', async () => {
    mockFindCategoryById.mockRejectedValue(new Error('connection lost'));

    const result = await fetchCategoryApi(category.id);

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Category could not be fetched');
    expect(result.category).toBeNull();
  });
});
