const { mockFetchOrdersApi, mockCacheLife, mockCacheTag } = vi.hoisted(() => ({
  mockFetchOrdersApi: vi.fn(),
  mockCacheLife: vi.fn(),
  mockCacheTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/orders/(services)/fetch-orders.api', () => ({
  fetchOrdersApi: mockFetchOrdersApi,
}));

vi.mock('@/app/admin/orders/(services)/cache-tags', () => ({
  ORDERS_CACHE_TAG: 'admin-orders',
}));

import { fetchOrdersCached } from '@/app/admin/orders/(services)/fetch-orders-cached';
import { ordersMock } from '../mocks/orders.mock';

const now = new Date('2026-12-12T10:00:00.000Z');

const apiResult = {
  ok: true,
  message: 'Orders fetched successfully',
  orders: ordersMock,
  pagination: { currentPage: 1, totalPages: 2 },
  total: 2,
};

describe('Tests on fetchOrdersCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(now);
    mockFetchOrdersApi.mockResolvedValue(apiResult);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('Should configure the cache and capture the snapshot timestamp', async () => {
    const result = await fetchOrdersCached({ page: 1 });

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-orders');
    expect(mockFetchOrdersApi).toHaveBeenCalledWith({
      searchTerm: undefined,
      status: undefined,
      page: 1,
      take: undefined,
    });
    expect(result).toEqual({ ...apiResult, renderedAt: now.getTime() });
  });

  test('Should keep the snapshot timestamp on failures', async () => {
    mockFetchOrdersApi.mockResolvedValue({
      ok: false,
      message: 'Orders could not be fetched',
      orders: null,
      pagination: null,
      total: null,
    });

    const result = await fetchOrdersCached({ status: 'pending' });

    expect(result.ok).toBe(false);
    expect(result.orders).toBeNull();
    expect(result.renderedAt).toBe(now.getTime());
  });
});
