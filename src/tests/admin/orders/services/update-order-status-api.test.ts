const { mockFindOrderById, mockUpdateOrderStatusRecord } = vi.hoisted(() => ({
  mockFindOrderById: vi.fn(),
  mockUpdateOrderStatusRecord: vi.fn(),
}));

vi.mock('@/app/admin/orders/(services)/orders.repository', () => ({
  findOrderById: mockFindOrderById,
  updateOrderStatusRecord: mockUpdateOrderStatusRecord,
}));

import { updateOrderStatusApi } from '@/app/admin/orders/(services)/update-order-status.api';
import { orderDetailsMock } from '../mocks/orders.mock';

describe('Tests on updateOrderStatusApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindOrderById.mockResolvedValue(orderDetailsMock);
    mockUpdateOrderStatusRecord.mockResolvedValue({
      ...orderDetailsMock,
      status: 'confirmed',
    });
  });

  test('Should update the status of an editable order', async () => {
    const result = await updateOrderStatusApi(
      'order_test_0001',
      'confirmed',
    );

    expect(mockUpdateOrderStatusRecord).toHaveBeenCalledWith(
      'order_test_0001',
      'confirmed',
    );
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Order status updated successfully');
    expect(result.order?.status).toBe('confirmed');
  });

  test('Should reject an unknown status', async () => {
    const result = await updateOrderStatusApi('order_test_0001', 'shipped');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe('Choose a valid order status');
    expect(mockUpdateOrderStatusRecord).not.toHaveBeenCalled();
  });

  test('Should not allow setting an order back to pending', async () => {
    const result = await updateOrderStatusApi('order_test_0001', 'pending');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe('Choose a valid order status');
    expect(mockUpdateOrderStatusRecord).not.toHaveBeenCalled();
  });

  test('Should return 404 when the order does not exist', async () => {
    mockFindOrderById.mockResolvedValue(null);

    const result = await updateOrderStatusApi('missing', 'confirmed');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Order not found');
  });

  test('Should reject completed and cancelled orders', async () => {
    for (const status of ['completed', 'cancelled'] as const) {
      mockFindOrderById.mockResolvedValue({
        ...orderDetailsMock,
        status,
      });

      const result = await updateOrderStatusApi(
        'order_test_0001',
        'confirmed',
      );

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(409);
      expect(result.message).toBe(
        'Completed or cancelled orders cannot be updated',
      );
    }

    expect(mockUpdateOrderStatusRecord).not.toHaveBeenCalled();
  });

  test('Should map a P2025 error to a 404', async () => {
    mockUpdateOrderStatusRecord.mockRejectedValue({ code: 'P2025' });

    const result = await updateOrderStatusApi(
      'order_test_0001',
      'confirmed',
    );

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Order not found');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockUpdateOrderStatusRecord.mockRejectedValue(
      new Error('connection lost'),
    );

    const result = await updateOrderStatusApi(
      'order_test_0001',
      'confirmed',
    );

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Order status could not be updated');
    expect(result.order).toBeNull();
  });
});
