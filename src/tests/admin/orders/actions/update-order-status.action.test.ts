const { mockUpdateOrderStatusApi, mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateOrderStatusApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/orders/(services)', () => ({
  ORDERS_CACHE_TAG: 'admin-orders',
  orderCacheTag: (id: string) => `admin-order-${id}`,
  updateOrderStatusApi: mockUpdateOrderStatusApi,
}));

import { updateOrderStatusAction } from '@/app/admin/orders/(actions)/update-order-status.action';
import { orderDetailsMock } from '../mocks/orders.mock';

describe('Tests on updateOrderStatusAction server action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateOrderStatusApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Order status updated successfully',
      order: { ...orderDetailsMock, status: 'confirmed' },
    });
  });

  test('Should update the status and invalidate the order caches', async () => {
    const result = await updateOrderStatusAction(
      'order_test_0001',
      'confirmed',
    );

    expect(mockUpdateOrderStatusApi).toHaveBeenCalledWith(
      'order_test_0001',
      'confirmed',
    );
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-orders');
    expect(mockUpdateTag).toHaveBeenCalledWith(
      'admin-order-order_test_0001',
    );
    expect(result.ok).toBe(true);
  });

  test('Should reject an invalid status before calling the service', async () => {
    const result = await updateOrderStatusAction(
      'order_test_0001',
      'shipped',
    );

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(mockUpdateOrderStatusApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should not invalidate the caches when the service fails', async () => {
    mockUpdateOrderStatusApi.mockResolvedValue({
      ok: false,
      statusCode: 409,
      message: 'Completed or cancelled orders cannot be updated',
      order: null,
    });

    const result = await updateOrderStatusAction(
      'order_test_0001',
      'confirmed',
    );

    expect(result.ok).toBe(false);
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
