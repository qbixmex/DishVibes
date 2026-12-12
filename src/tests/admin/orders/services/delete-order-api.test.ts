const { mockRemoveOrder } = vi.hoisted(() => ({
  mockRemoveOrder: vi.fn(),
}));

vi.mock('@/app/admin/orders/(services)/orders.repository', () => ({
  removeOrder: mockRemoveOrder,
}));

import { deleteOrderApi } from '@/app/admin/orders/(services)/delete-order.api';

describe('Tests on deleteOrderApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRemoveOrder.mockResolvedValue(true);
  });

  test('Should delete an order', async () => {
    const result = await deleteOrderApi('order_test_0001');

    expect(mockRemoveOrder).toHaveBeenCalledWith('order_test_0001');
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Order deleted successfully');
  });

  test('Should return 404 when the order does not exist', async () => {
    mockRemoveOrder.mockResolvedValue(false);

    const result = await deleteOrderApi('missing');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Order not found');
  });

  test('Should return a generic error when the repository fails', async () => {
    mockRemoveOrder.mockRejectedValue(new Error('connection lost'));

    const result = await deleteOrderApi('order_test_0001');

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Order could not be deleted');
  });
});
