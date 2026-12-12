const { mockUpdateOrderApi, mockUpdateTag } = vi.hoisted(() => ({
  mockUpdateOrderApi: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  updateTag: mockUpdateTag,
}));

vi.mock('@/app/admin/orders/(services)', () => ({
  ORDERS_CACHE_TAG: 'admin-orders',
  orderCacheTag: (id: string) => `admin-order-${id}`,
  updateOrderApi: mockUpdateOrderApi,
}));

import { updateOrderAction } from '@/app/admin/orders/(actions)/update-order.action';
import { orderDetailsMock } from '../mocks/orders.mock';

const validInput = {
  customerName: '  Jane Doe  ',
  customerPhone: ' 5551234567 ',
  customerEmail: '',
  fulfillment: 'pickup',
  address: '',
  notes: '',
  lines: [{ lineId: 'item_test_0001', dishId: 'dish_test_0001', quantity: 2 }],
};

describe('Tests on updateOrderAction server action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateOrderApi.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Order updated successfully',
      order: orderDetailsMock,
    });
  });

  test('Should validate the input and invalidate the order caches', async () => {
    const result = await updateOrderAction('order_test_0001', validInput);

    expect(mockUpdateOrderApi).toHaveBeenCalledWith('order_test_0001', {
      customerName: 'Jane Doe',
      customerPhone: '5551234567',
      customerEmail: null,
      fulfillment: 'pickup',
      address: null,
      notes: null,
      lines: [
        {
          lineId: 'item_test_0001',
          dishId: 'dish_test_0001',
          quantity: 2,
        },
      ],
    });
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-orders');
    expect(mockUpdateTag).toHaveBeenCalledWith(
      'admin-order-order_test_0001',
    );
    expect(result.ok).toBe(true);
  });

  test('Should reject invalid customer data before calling the service', async () => {
    const result = await updateOrderAction('order_test_0001', {
      ...validInput,
      customerName: 'Al',
    });

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(
      'Name must be at least 3 characters length',
    );
    expect(mockUpdateOrderApi).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should require a delivery address', async () => {
    const result = await updateOrderAction('order_test_0001', {
      ...validInput,
      fulfillment: 'delivery',
      address: '',
    });

    expect(result.ok).toBe(false);
    expect(result.message).toBe('An address is required for delivery');
    expect(mockUpdateOrderApi).not.toHaveBeenCalled();
  });

  test('Should reject an order without lines', async () => {
    const result = await updateOrderAction('order_test_0001', {
      ...validInput,
      lines: [],
    });

    expect(result.ok).toBe(false);
    expect(result.message).toBe('An order must have at least one line');
    expect(mockUpdateOrderApi).not.toHaveBeenCalled();
  });

  test('Should not invalidate the caches when the service fails', async () => {
    mockUpdateOrderApi.mockResolvedValue({
      ok: false,
      statusCode: 409,
      message: 'Completed or cancelled orders cannot be edited',
      order: null,
    });

    const result = await updateOrderAction('order_test_0001', validInput);

    expect(result.ok).toBe(false);
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});
