const {
  mockFindPublicDishesByIds,
  mockInsertOrder,
  mockUpdateTag,
  mockAfter,
  mockNotifyNewOrder,
} = vi.hoisted(() => ({
  mockFindPublicDishesByIds: vi.fn(),
  mockInsertOrder: vi.fn(),
  mockUpdateTag: vi.fn(),
  mockAfter: vi.fn(),
  mockNotifyNewOrder: vi.fn(),
}));

vi.mock('next/cache', () => ({
  updateTag: mockUpdateTag,
}));

vi.mock('next/server', () => ({
  after: mockAfter,
}));

vi.mock('@/lib/notify-new-order', () => ({
  notifyNewOrder: mockNotifyNewOrder,
}));

vi.mock('@/app/(public)/(services)/dishes.repository', () => ({
  findPublicDishesByIds: mockFindPublicDishesByIds,
}));

vi.mock('@/app/(public)/(services)/orders.repository', () => ({
  insertOrder: mockInsertOrder,
}));

import { submitOrderAction } from '@/app/(public)/checkout/(actions)/submit-order.action';
import type { CheckoutValues } from '@/app/(public)/checkout/(components)/checkout-schema';
import { dishes } from '@/shared/data/all-dishes';

const dish = dishes[0];

const customer: CheckoutValues = {
  name: 'Jane Doe',
  phone: '5551234567',
  email: '',
  fulfillment: 'pickup',
  address: '',
  notes: '',
};

const createInput = (
  overrides: Partial<Parameters<typeof submitOrderAction>[0]> = {},
) => ({
  customer,
  promoCode: null,
  lines: [
    {
      dishId: dish.id,
      quantity: 2,
      specialInstructions: '',
    },
  ],
  ...overrides,
});

describe('Tests on the submitOrderAction() server action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindPublicDishesByIds.mockImplementation(
      async (ids: string[]) =>
        dishes
          .filter((item) => ids.includes(item.id))
          .map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
          })),
    );
    mockInsertOrder.mockResolvedValue({
      id: 'order_test_0001',
      orderNumber: 'DV-ABC123',
    });
    mockAfter.mockImplementation((callback: () => unknown) => callback());
    mockNotifyNewOrder.mockResolvedValue(undefined);
  });

  test('Should persist a valid order and return its number', async () => {
    const result = await submitOrderAction(createInput());

    expect(result.success).toBe(true);
    expect(result.error).toBeNull();
    expect(result.orderNumber).toBe('DV-ABC123');
    expect(result.totals?.subtotal).toBeCloseTo(dish.price * 2, 2);
    expect(mockFindPublicDishesByIds).toHaveBeenCalledWith([dish.id]);
    expect(mockInsertOrder).toHaveBeenCalledWith({
      customerName: customer.name,
      customerPhone: customer.phone,
      customerEmail: null,
      fulfillment: 'pickup',
      address: null,
      notes: null,
      promoCode: null,
      totals: expect.objectContaining({
        subtotal: dish.price * 2,
      }),
      lines: [
        {
          dishId: dish.id,
          dishName: dish.name,
          unitPrice: dish.price,
          quantity: 2,
          specialInstructions: '',
          position: 1,
        },
      ],
    });
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-orders');
    expect(mockNotifyNewOrder).toHaveBeenCalledWith({
      id: 'order_test_0001',
      orderNumber: 'DV-ABC123',
    });
  });

  test('Should re-price the order from the database', async () => {
    mockFindPublicDishesByIds.mockResolvedValue([
      { id: dish.id, name: 'Updated dish', price: 99 },
    ]);

    const result = await submitOrderAction(
      createInput({
        lines: [
          {
            dishId: dish.id,
            quantity: 1,
            specialInstructions: '',
          },
        ],
      }),
    );

    expect(result.totals?.subtotal).toBeCloseTo(99, 2);
    expect(mockInsertOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        lines: [
          expect.objectContaining({
            dishName: 'Updated dish',
            unitPrice: 99,
          }),
        ],
      }),
    );
  });

  test('Should apply a valid promo code', async () => {
    const result = await submitOrderAction(
      createInput({ promoCode: 'DISH10' }),
    );

    expect(result.totals?.discount).toBeCloseTo(dish.price * 2 * 0.1, 2);
    expect(mockInsertOrder).toHaveBeenCalledWith(
      expect.objectContaining({ promoCode: 'DISH10' }),
    );
  });

  test('Should reject an unknown promo code before reading the dishes', async () => {
    const result = await submitOrderAction(
      createInput({ promoCode: 'NOPE' }),
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe('That promo code is not valid');
    expect(mockFindPublicDishesByIds).not.toHaveBeenCalled();
    expect(mockInsertOrder).not.toHaveBeenCalled();
  });

  test('Should fail when the order is empty', async () => {
    const result = await submitOrderAction(createInput({ lines: [] }));

    expect(result.success).toBe(false);
    expect(result.error).toBe('Your order is empty');
    expect(result.orderNumber).toBeNull();
    expect(mockInsertOrder).not.toHaveBeenCalled();
  });

  test('Should fail when a dish is not available', async () => {
    const result = await submitOrderAction(
      createInput({
        lines: [
          {
            dishId: 'missing-dish',
            quantity: 1,
            specialInstructions: '',
          },
        ],
      }),
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe(
      'One of the dishes in your order is no longer available',
    );
    expect(mockInsertOrder).not.toHaveBeenCalled();
  });

  test('Should fail when a quantity is out of range', async () => {
    const result = await submitOrderAction(
      createInput({
        lines: [
          {
            dishId: dish.id,
            quantity: 0,
            specialInstructions: '',
          },
        ],
      }),
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe(
      'One of the order lines has an invalid quantity',
    );
    expect(mockInsertOrder).not.toHaveBeenCalled();
  });

  test('Should validate the customer details', async () => {
    const result = await submitOrderAction(
      createInput({ customer: { ...customer, name: 'Al' } }),
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe('Name must be at least 3 characters length');
    expect(mockInsertOrder).not.toHaveBeenCalled();
  });

  test('Should keep the cart untouched when the database fails', async () => {
    mockInsertOrder.mockRejectedValue(new Error('connection lost'));

    const result = await submitOrderAction(createInput());

    expect(result.success).toBe(false);
    expect(result.error).toBe(
      'Your order could not be placed. Please try again.',
    );
    expect(result.orderNumber).toBeNull();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should keep the special instructions of every line', async () => {
    await submitOrderAction(
      createInput({
        lines: [
          {
            dishId: dish.id,
            quantity: 1,
            specialInstructions: '  No onions  ',
          },
        ],
      }),
    );

    expect(mockInsertOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        lines: [
          expect.objectContaining({
            specialInstructions: '  No onions  ',
          }),
        ],
      }),
    );
  });
});
