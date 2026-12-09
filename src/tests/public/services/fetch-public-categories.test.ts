const { mockFindPublicCategories, mockCacheLife, mockCacheTag } = vi.hoisted(
  () => ({
    mockFindPublicCategories: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
  }),
);

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/(public)/(services)/categories.repository', () => ({
  findPublicCategories: mockFindPublicCategories,
}));

import { fetchPublicCategories } from '@/app/(public)/(services)/fetch-public-categories';
import { categories } from '@/tests/fixtures/categories';

describe('Tests on fetchPublicCategories', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindPublicCategories.mockResolvedValue(categories);
  });

  test('Should cache the public list under the categories tag', async () => {
    const result = await fetchPublicCategories();

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-categories');
    expect(mockFindPublicCategories).toHaveBeenCalledTimes(1);
    expect(result).toEqual(categories);
  });
});
