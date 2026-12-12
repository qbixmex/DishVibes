const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    order: {
      create: vi.fn(),
    },
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import { insertOrder } from '@/app/(public)/(services)/orders.repository';
import type { CreateOrderRecord } from '@/app/(public)/(services)/orders.repository';

const createRecord = (
  overrides: Partial<CreateOrderRecord> = {},
): CreateOrderRecord => ({
  customerName: '  Jane Doe  ',
  customerPhone: ' 5551234567 ',
  customerEmail: ' jane@example.com ',
  fulfillment: 'delivery',
  address: ' 123 Main St ',
  notes: ' Ring the bell ',
  promoCode: 'DISH10',
  totals: {
    subtotal: 20,
    discount: 2,
    tax: 1.49,
    total: 19.49,
  },
  lines: [
    {
      dishId: 'dish_test_0001',
      dishName: ' Pepperoni Pizza ',
      unitPrice: 10,
      quantity: 2,
      specialInstructions: ' No onions ',
      position: 1,
    },
  ],
  ...overrides,
});

describe('Tests on the public orders repository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.order.create.mockImplementation(
      async ({ data }: { data: { orderNumber: string } }) => ({
        id: 'order_test_0001',
        orderNumber: data.orderNumber,
      }),
    );
  });

  test('Should persist the order with a snapshot of every line', async () => {
    const order = await insertOrder(createRecord());

    expect(order.id).toBe('order_test_0001');
    expect(order.orderNumber).toMatch(/^DV-[A-Z0-9]{6}$/);
    expect(mockPrisma.order.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        orderNumber: order.orderNumber,
        status: 'pending',
        customerName: 'Jane Doe',
        customerPhone: '5551234567',
        customerEmail: 'jane@example.com',
        fulfillment: 'delivery',
        address: '123 Main St',
        notes: 'Ring the bell',
        promoCode: 'DISH10',
        subtotal: '20.00',
        discount: '2.00',
        tax: '1.49',
        total: '19.49',
        items: {
          create: [
            {
              dishId: 'dish_test_0001',
              dishName: 'Pepperoni Pizza',
              unitPrice: '10.00',
              quantity: 2,
              specialInstructions: 'No onions',
              position: 1,
            },
          ],
        },
      }),
      select: { id: true, orderNumber: true },
    });
  });

  test('Should store empty optional values as null', async () => {
    await insertOrder(
      createRecord({
        customerEmail: ' ',
        address: '',
        notes: ' ',
        promoCode: null,
      }),
    );

    expect(mockPrisma.order.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          customerEmail: null,
          address: null,
          notes: null,
          promoCode: null,
        }),
      }),
    );
  });

  test('Should retry when the generated order number already exists', async () => {
    mockPrisma.order.create
      .mockRejectedValueOnce({ code: 'P2002' })
      .mockImplementationOnce(
        async ({ data }: { data: { orderNumber: string } }) => ({
          id: 'order_test_0002',
          orderNumber: data.orderNumber,
        }),
      );

    const order = await insertOrder(createRecord());

    expect(mockPrisma.order.create).toHaveBeenCalledTimes(2);
    expect(order.id).toBe('order_test_0002');
  });

  test('Should throw after exhausting the order number attempts', async () => {
    mockPrisma.order.create.mockRejectedValue({ code: 'P2002' });

    await expect(insertOrder(createRecord())).rejects.toEqual({
      code: 'P2002',
    });
    expect(mockPrisma.order.create).toHaveBeenCalledTimes(5);
  });

  test('Should rethrow other database errors without retrying', async () => {
    mockPrisma.order.create.mockRejectedValue(new Error('connection lost'));

    await expect(insertOrder(createRecord())).rejects.toThrow(
      'connection lost',
    );
    expect(mockPrisma.order.create).toHaveBeenCalledTimes(1);
  });
});
