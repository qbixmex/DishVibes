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
  renderedAt: 1_767_000_000_000,
};

describe('Tests on fetchOrdersAction server action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchOrdersCached.mockResolvedValue(cachedResult);
  });

  test('Should forward the options and the cached snapshot timestamp', async () => {
    const result = await fetchOrdersAction({
      searchTerm: 'jane',
      status: 'pending',
      page: 2,
      take: 25,
    });

    expect(mockFetchOrdersCached).toHaveBeenCalledWith({
      searchTerm: 'jane',
      status: 'pending',
      page: 2,
      take: 25,
    });
    // A `Date.now()` in the action would overwrite this value.
    expect(result).toEqual(cachedResult);
  });
});
