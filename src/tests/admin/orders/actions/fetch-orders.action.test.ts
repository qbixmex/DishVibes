const { mockFetchOrdersCached } = vi.hoisted(() => ({
  mockFetchOrdersCached: vi.fn(),
}));

vi.mock('@/app/admin/orders/(services)', () => ({
  fetchOrdersCached: mockFetchOrdersCached,
}));

import { fetchOrdersAction } from '@/app/admin/orders/(actions)/fetch-orders.action';

const cachedResult = {
  ok: true,
  message: 'Orders fetched successfully',
  orders: [],
  pagination: null,
  total: 0,
};

describe('Tests on fetchOrdersAction server action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchOrdersCached.mockResolvedValue(cachedResult);
  });

  test('Should forward the options and add a fresh renderedAt timestamp', async () => {
    const before = Date.now();
    const result = await fetchOrdersAction({
      searchTerm: 'jane',
      status: 'pending',
      page: 2,
      take: 25,
    });
    const after = Date.now();

    expect(mockFetchOrdersCached).toHaveBeenCalledWith({
      searchTerm: 'jane',
      status: 'pending',
      page: 2,
      take: 25,
    });
    expect(result).toMatchObject(cachedResult);
    expect(result.renderedAt).toBeGreaterThanOrEqual(before);
    expect(result.renderedAt).toBeLessThanOrEqual(after);
  });
});
