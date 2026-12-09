const {
  mockCacheLife,
  mockCacheTag,
  mockFindPublicDishBySlug,
  mockFindPublicDishCatalog,
  mockFindPublicDishSlugs,
} = vi.hoisted(() => ({
  mockCacheLife: vi.fn(),
  mockCacheTag: vi.fn(),
  mockFindPublicDishBySlug: vi.fn(),
  mockFindPublicDishCatalog: vi.fn(),
  mockFindPublicDishSlugs: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/(public)/(services)/dishes.repository', () => ({
  findPublicDishBySlug: mockFindPublicDishBySlug,
  findPublicDishCatalog: mockFindPublicDishCatalog,
  findPublicDishSlugs: mockFindPublicDishSlugs,
}));

import {
  fetchPublicDishBySlug,
  fetchPublicDishCatalog,
  fetchPublicDishSlugs,
} from '@/app/(public)/(services)/fetch-public-dishes';
import { dishes } from '@/shared/data/all-dishes';

const expectCacheHeaders = () => {
  expect(mockCacheLife).toHaveBeenCalledWith('max');
  expect(mockCacheTag).toHaveBeenCalledWith('admin-dishes');
  expect(mockCacheTag).toHaveBeenCalledWith('admin-categories');
};

describe('Tests on the cached public dishes services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindPublicDishCatalog.mockResolvedValue(dishes);
    mockFindPublicDishBySlug.mockResolvedValue(dishes[0]);
    mockFindPublicDishSlugs.mockResolvedValue(dishes.map((dish) => dish.slug));
  });

  test('Should cache the catalog under the dish and category tags', async () => {
    const result = await fetchPublicDishCatalog();

    expectCacheHeaders();
    expect(mockFindPublicDishCatalog).toHaveBeenCalledTimes(1);
    expect(result).toEqual(dishes);
  });

  test('Should cache a dish by slug under the dish and category tags', async () => {
    const result = await fetchPublicDishBySlug(dishes[0].slug);

    expectCacheHeaders();
    expect(mockFindPublicDishBySlug).toHaveBeenCalledWith(dishes[0].slug);
    expect(result).toEqual(dishes[0]);
  });

  test('Should cache the dish slugs under the dish and category tags', async () => {
    const result = await fetchPublicDishSlugs();

    expectCacheHeaders();
    expect(mockFindPublicDishSlugs).toHaveBeenCalledTimes(1);
    expect(result).toEqual(dishes.map((dish) => dish.slug));
  });
});
