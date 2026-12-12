const {
  mockFindOrderById,
  mockFindDishSnapshotsByIds,
  mockUpdateOrderRecord,
} = vi.hoisted(() => ({
  mockFindOrderById: vi.fn(),
  mockFindDishSnapshotsByIds: vi.fn(),
  mockUpdateOrderRecord: vi.fn(),
}));

vi.mock('@/app/admin/orders/(services)/orders.repository', () => ({
  findOrderById: mockFindOrderById,
  findDishSnapshotsByIds: mockFindDishSnapshotsByIds,
  updateOrderRecord: mockUpdateOrderRecord,
}));

import { updateOrderApi } from '@/app/admin/orders/(services)/update-order.api';
import { orderDetailsMock } from '../mocks/orders.mock';

const input = {
  customerName: 'Jane Doe Updated',
  customerPhone: '5551234567',
  customerEmail: null,
  fulfillment: 'pickup' as const,
  address: null,
  notes: null,
  lines: [
    { lineId: 'item_test_0001', quantity: 3 },
    { dishId: 'dish_test_0002', quantity: 1 },
  ],
};

const updatedOrder = {
  ...orderDetailsMock,
  customerName: input.customerName,
  subtotal: 51,
  tax: 4.21,
  total: 55.21,
};

describe('Tests on updateOrderApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindOrderById.mockResolvedValue(orderDetailsMock);
    mockFindDishSnapshotsByIds.mockResolvedValue([
      {
        id: 'dish_test_0001',
        name: 'Pepperoni Pizza Updated',
        price: 12,
        isActive: true,
      },
      {
        id: 'dish_test_0002',
        name: 'Truffle Burger',
        price: 15,
        isActive: true,
      },
    ]);
    mockUpdateOrderRecord.mockResolvedValue(updatedOrder);
  });

  test('Should re-price the lines and recalculate the totals', async () => {
    const result = await updateOrderApi('order_test_0001', input);

    expect(mockFindDishSnapshotsByIds).toHaveBeenCalledWith([
      'dish_test_0001',
      'dish_test_0002',
    ]);
    expect(mockUpdateOrderRecord).toHaveBeenCalledWith(
      'order_test_0001',
      expect.objectContaining({
        customerName: input.customerName,
        promoCode: null,
        totals: {
          subtotal: 51,
          discount: 0,
          tax: 4.21,
          total: 55.21,
        },
        lines: [
          {
            dishId: 'dish_test_0001',
            dishName: 'Pepperoni Pizza Updated',
            unitPrice: 12,
            quantity: 3,
            specialInstructions: 'No onions',
            position: 1,
          },
          {
            dishId: 'dish_test_0002',
            dishName: 'Truffle Burger',
            unitPrice: 15,
            quantity: 1,
            specialInstructions: '',
            position: 2,
          },
        ],
      }),
    );
    expect(result.ok).toBe(true);
    expect(result.statusCode).toBe(200);
    expect(result.message).toBe('Order updated successfully');
    expect(result.order).toEqual(updatedOrder);
  });

  test('Should keep the snapshot when the dish was deleted', async () => {
    mockFindOrderById.mockResolvedValue({
      ...orderDetailsMock,
      items: [
        {
          ...orderDetailsMock.items[0],
          dishId: 'deleted_dish',
        },
      ],
    });
    mockFindDishSnapshotsByIds.mockResolvedValue([]);

    const result = await updateOrderApi('order_test_0001', {
      ...input,
      lines: [{ lineId: 'item_test_0001', quantity: 3 }],
    });

    expect(mockUpdateOrderRecord).toHaveBeenCalledWith(
      'order_test_0001',
      expect.objectContaining({
        lines: [
          expect.objectContaining({
            dishId: 'deleted_dish',
            dishName: 'Pepperoni Pizza',
            unitPrice: 10,
            quantity: 3,
            specialInstructions: 'No onions',
          }),
        ],
      }),
    );
    expect(result.ok).toBe(true);
  });

  test('Should remove a promo code that is no longer valid', async () => {
    mockFindOrderById.mockResolvedValue({
      ...orderDetailsMock,
      promoCode: 'OLD',
    });

    await updateOrderApi('order_test_0001', {
      ...input,
      lines: [{ lineId: 'item_test_0001', quantity: 2 }],
    });

    expect(mockUpdateOrderRecord).toHaveBeenCalledWith(
      'order_test_0001',
      expect.objectContaining({
        promoCode: null,
        totals: expect.objectContaining({ discount: 0 }),
      }),
    );
  });

  test('Should keep a valid promo code and its discount', async () => {
    mockFindOrderById.mockResolvedValue({
      ...orderDetailsMock,
      promoCode: 'DISH10',
    });

    await updateOrderApi('order_test_0001', {
      ...input,
      lines: [{ lineId: 'item_test_0001', quantity: 2 }],
    });

    expect(mockUpdateOrderRecord).toHaveBeenCalledWith(
      'order_test_0001',
      expect.objectContaining({
        promoCode: 'DISH10',
        totals: expect.objectContaining({ discount: 2.4 }),
      }),
    );
  });

  test('Should return 404 when the order does not exist', async () => {
    mockFindOrderById.mockResolvedValue(null);

    const result = await updateOrderApi('missing', input);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Order not found');
    expect(mockUpdateOrderRecord).not.toHaveBeenCalled();
  });

  test('Should reject completed and cancelled orders', async () => {
    for (const status of ['completed', 'cancelled'] as const) {
      mockFindOrderById.mockResolvedValue({
        ...orderDetailsMock,
        status,
      });

      const result = await updateOrderApi('order_test_0001', input);

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(409);
      expect(result.message).toBe(
        'Completed or cancelled orders cannot be edited',
      );
    }

    expect(mockUpdateOrderRecord).not.toHaveBeenCalled();
  });

  test('Should reject an order without lines', async () => {
    const result = await updateOrderApi('order_test_0001', {
      ...input,
      lines: [],
    });

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe('An order must have at least one line');
    expect(mockUpdateOrderRecord).not.toHaveBeenCalled();
  });

  test('Should reject invalid quantities', async () => {
    for (const quantity of [0, 21, 1.5]) {
      const result = await updateOrderApi('order_test_0001', {
        ...input,
        lines: [{ lineId: 'item_test_0001', quantity }],
      });

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.message).toBe(
        'One of the order lines has an invalid quantity',
      );
    }

    expect(mockUpdateOrderRecord).not.toHaveBeenCalled();
  });

  test('Should reject duplicated or unknown line ids', async () => {
    const duplicated = await updateOrderApi('order_test_0001', {
      ...input,
      lines: [
        { lineId: 'item_test_0001', quantity: 1 },
        { lineId: 'item_test_0001', quantity: 2 },
      ],
    });

    expect(duplicated.ok).toBe(false);
    expect(duplicated.message).toBe('One of the order lines no longer exists');

    const unknown = await updateOrderApi('order_test_0001', {
      ...input,
      lines: [{ lineId: 'missing', quantity: 1 }],
    });

    expect(unknown.ok).toBe(false);
    expect(unknown.message).toBe('One of the order lines no longer exists');
    expect(mockUpdateOrderRecord).not.toHaveBeenCalled();
  });

  test('Should require a dish for every new line', async () => {
    const result = await updateOrderApi('order_test_0001', {
      ...input,
      lines: [{ quantity: 1 }],
    });

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe('Choose a dish for every new order line');
  });

  test('Should reject missing or inactive dishes on new lines', async () => {
    mockFindDishSnapshotsByIds.mockResolvedValue([
      {
        id: 'dish_test_0002',
        name: 'Truffle Burger',
        price: 15,
        isActive: false,
      },
    ]);

    const result = await updateOrderApi('order_test_0001', {
      ...input,
      lines: [{ dishId: 'dish_test_0002', quantity: 1 }],
    });

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(400);
    expect(result.message).toBe(
      'One of the selected dishes is not available',
    );
    expect(mockUpdateOrderRecord).not.toHaveBeenCalled();
  });

  test('Should return 404 when the repository does not find the order on update', async () => {
    mockUpdateOrderRecord.mockResolvedValue(null);

    const result = await updateOrderApi('order_test_0001', input);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Order not found');
  });

  test('Should map a P2025 error to a 404', async () => {
    mockUpdateOrderRecord.mockRejectedValue({ code: 'P2025' });

    const result = await updateOrderApi('order_test_0001', input);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.message).toBe('Order not found');
  });

  test('Should return a generic error on unexpected failures', async () => {
    mockUpdateOrderRecord.mockRejectedValue(new Error('connection lost'));

    const result = await updateOrderApi('order_test_0001', input);

    expect(result.ok).toBe(false);
    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Order could not be updated');
    expect(result.order).toBeNull();
  });
});
