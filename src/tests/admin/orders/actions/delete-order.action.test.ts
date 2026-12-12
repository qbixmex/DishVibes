const { mockDeleteOrderApi, mockUpdateTag } = vi.hoisted(() => ({
  mockDeleteOrderApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/orders/(services)', () => ({
  ORDERS_CACHE_TAG: 'admin-orders',
  orderCacheTag: (id: string) => `admin-order-${id}`,
  deleteOrderApi: mockDeleteOrderApi,
}));

import { deleteOrderAction } from '@/app/admin/orders/(actions)/delete-order.action';

describe('Tests on deleteOrderAction server action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteOrderApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Order deleted successfully',
    });
  });

  test('Should delete the order and invalidate the order caches', async () => {
    const result = await deleteOrderAction('order_test_0001');

    expect(mockDeleteOrderApi).toHaveBeenCalledWith('order_test_0001');
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-orders');
    expect(mockUpdateTag).toHaveBeenCalledWith(
      'admin-order-order_test_0001',
    );
    expect(result.ok).toBe(true);
  });

  test('Should not invalidate the caches when the service fails', async () => {
    mockDeleteOrderApi.mockResolvedValue({
      ok: false,
      statusCode: 404,
      message: 'Order not found',
    });

    const result = await deleteOrderAction('missing');

    expect(result.ok).toBe(false);
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
