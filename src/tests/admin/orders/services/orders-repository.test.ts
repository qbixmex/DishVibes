const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    order: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
    },
    dish: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {
  findDishSnapshotsByIds,
  findOrderById,
  findOrderDishOptions,
  findOrders,
  ORDERS_PER_PAGE,
  removeOrder,
  updateOrderRecord,
  updateOrderStatusRecord,
} from '@/app/admin/orders/(services)/orders.repository';

const createdAt = new Date('2026-12-10T12:00:00.000Z');
const updatedAt = new Date('2026-12-10T12:30:00.000Z');

const dbOrder = {
  id: 'order_test_0001',
  orderNumber: 'DV-ABC123',
  status: 'pending',
  customerName: 'Jane Doe',
  customerPhone: '5551234567',
  customerEmail: 'jane@example.com',
  fulfillment: 'pickup',
  address: null,
  notes: 'Ring the bell',
  promoCode: null,
  subtotal: '20.00',
  discount: '0.00',
  tax: '1.65',
  total: '21.65',
  createdAt,
  updatedAt,
};

const dbItem = {
  id: 'item_test_0001',
  dishId: 'dish_test_0001',
  dishName: 'Pepperoni Pizza',
  unitPrice: '10.00',
  quantity: 2,
  specialInstructions: 'No onions',
  position: 1,
};

const dbOrderSummary = {
  ...dbOrder,
  _count: { items: 2 },
};

const dbOrderDetails = {
  ...dbOrder,
  items: [dbItem],
};

describe('Tests on the Prisma orders repository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should return the first page of orders, newest first', async () => {
    mockPrisma.order.count.mockResolvedValue(1);
    mockPrisma.order.findMany.mockResolvedValue([dbOrderSummary]);

    const result = await findOrders();

    expect(mockPrisma.order.count).toHaveBeenCalledWith({ where: {} });
    expect(mockPrisma.order.findMany).toHaveBeenCalledWith({
      where: {},
      select: expect.objectContaining({
        id: true,
        orderNumber: true,
        status: true,
        _count: { select: { items: true } },
      }),
      orderBy: [{ createdAt: 'desc' }, { orderNumber: 'desc' }],
      skip: 0,
      take: ORDERS_PER_PAGE,
    });
    expect(result.orders[0]).toEqual(
      expect.objectContaining({
        id: dbOrder.id,
        subtotal: 20,
        discount: 0,
        tax: 1.65,
        total: 21.65,
        itemCount: 2,
      }),
    );
    expect(result.total).toBe(1);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(1);
  });

  test('Should return every order when take is all', async () => {
    mockPrisma.order.findMany.mockResolvedValue([dbOrderSummary]);

    const result = await findOrders({ take: 'all' });

    expect(mockPrisma.order.count).not.toHaveBeenCalled();
    expect(mockPrisma.order.findMany).toHaveBeenCalledWith({
      where: {},
      select: expect.objectContaining({ id: true }),
      orderBy: [{ createdAt: 'desc' }, { orderNumber: 'desc' }],
    });
    expect(result.total).toBe(1);
    expect(result.totalPages).toBe(1);
  });

  test('Should clamp the requested page to the last page', async () => {
    mockPrisma.order.count.mockResolvedValue(10);
    mockPrisma.order.findMany.mockResolvedValue([dbOrderSummary]);

    const result = await findOrders({ page: 99 });

    expect(mockPrisma.order.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0 }),
    );
    expect(result.currentPage).toBe(1);
  });

  test('Should search by number, customer, phone and email', async () => {
    mockPrisma.order.count.mockResolvedValue(1);
    mockPrisma.order.findMany.mockResolvedValue([dbOrderSummary]);

    await findOrders({ searchTerm: '  jane  ' });

    const where = {
      OR: [
        { orderNumber: { contains: 'jane', mode: 'insensitive' } },
        { customerName: { contains: 'jane', mode: 'insensitive' } },
        { customerPhone: { contains: 'jane' } },
        { customerEmail: { contains: 'jane', mode: 'insensitive' } },
      ],
    };

    expect(mockPrisma.order.count).toHaveBeenCalledWith({ where });
  });

  test('Should filter by status', async () => {
    mockPrisma.order.count.mockResolvedValue(1);
    mockPrisma.order.findMany.mockResolvedValue([dbOrderSummary]);

    await findOrders({ status: 'completed' });

    expect(mockPrisma.order.count).toHaveBeenCalledWith({
      where: { status: 'completed' },
    });
  });

  test('Should find an order with its items and map the decimals', async () => {
    mockPrisma.order.findUnique.mockResolvedValue(dbOrderDetails);

    const order = await findOrderById(dbOrder.id);

    expect(mockPrisma.order.findUnique).toHaveBeenCalledWith({
      where: { id: dbOrder.id },
      select: expect.objectContaining({
        id: true,
        items: expect.objectContaining({
          orderBy: { position: 'asc' },
        }),
      }),
    });
    expect(order).toEqual(
      expect.objectContaining({
        id: dbOrder.id,
        subtotal: 20,
        items: [
          expect.objectContaining({
            id: dbItem.id,
            unitPrice: 10,
            quantity: 2,
          }),
        ],
      }),
    );
  });

  test('Should return null when the order does not exist', async () => {
    mockPrisma.order.findUnique.mockResolvedValue(null);

    await expect(findOrderById('missing')).resolves.toBeNull();
  });

  test('Should list the active dishes available to add to an order', async () => {
    mockPrisma.dish.findMany.mockResolvedValue([
      {
        id: 'dish_test_0001',
        name: 'Pepperoni Pizza',
        price: '10.00',
        category: { name: 'Pizza', sortOrder: 1 },
      },
    ]);

    const options = await findOrderDishOptions();

    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith({
      where: { isActive: true },
      select: expect.objectContaining({
        id: true,
        name: true,
        price: true,
        category: { select: { name: true, sortOrder: true } },
      }),
      orderBy: [
        { category: { sortOrder: 'asc' } },
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
    });
    expect(options).toEqual([
      {
        id: 'dish_test_0001',
        name: 'Pepperoni Pizza',
        price: 10,
        categoryName: 'Pizza',
      },
    ]);
  });

  test('Should read dish snapshots by ids and skip empty lists', async () => {
    mockPrisma.dish.findMany.mockResolvedValue([
      {
        id: 'dish_test_0001',
        name: 'Pepperoni Pizza',
        price: '10.00',
        isActive: true,
      },
    ]);

    const dishes = await findDishSnapshotsByIds(['dish_test_0001']);

    expect(mockPrisma.dish.findMany).toHaveBeenCalledWith({
      where: { id: { in: ['dish_test_0001'] } },
      select: { id: true, name: true, price: true, isActive: true },
    });
    expect(dishes).toEqual([
      {
        id: 'dish_test_0001',
        name: 'Pepperoni Pizza',
        price: 10,
        isActive: true,
      },
    ]);

    await expect(findDishSnapshotsByIds([])).resolves.toEqual([]);
    expect(mockPrisma.dish.findMany).toHaveBeenCalledTimes(1);
  });

  test('Should replace the lines and totals when updating an order', async () => {
    mockPrisma.order.update.mockResolvedValue(dbOrderDetails);

    const order = await updateOrderRecord(dbOrder.id, {
      customerName: '  Jane Doe  ',
      customerPhone: ' 5551234567 ',
      customerEmail: ' jane@example.com ',
      fulfillment: 'delivery',
      address: ' 123 Main St ',
      notes: ' ',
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
    });

    expect(mockPrisma.order.update).toHaveBeenCalledWith({
      where: { id: dbOrder.id },
      data: expect.objectContaining({
        customerName: 'Jane Doe',
        customerPhone: '5551234567',
        customerEmail: 'jane@example.com',
        fulfillment: 'delivery',
        address: '123 Main St',
        notes: null,
        promoCode: 'DISH10',
        subtotal: '20.00',
        discount: '2.00',
        tax: '1.49',
        total: '19.49',
        items: {
          deleteMany: {},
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
      select: expect.objectContaining({ id: true }),
    });
    expect(order).not.toBeNull();
  });

  test('Should update the order status', async () => {
    mockPrisma.order.update.mockResolvedValue(dbOrderDetails);

    const order = await updateOrderStatusRecord(dbOrder.id, 'completed');

    expect(mockPrisma.order.update).toHaveBeenCalledWith({
      where: { id: dbOrder.id },
      data: { status: 'completed' },
      select: expect.objectContaining({ id: true }),
    });
    expect(order).not.toBeNull();
  });

  test('Should remove an order', async () => {
    mockPrisma.order.deleteMany.mockResolvedValue({ count: 1 });

    await expect(removeOrder(dbOrder.id)).resolves.toBe(true);
    expect(mockPrisma.order.deleteMany).toHaveBeenCalledWith({
      where: { id: dbOrder.id },
    });

    mockPrisma.order.deleteMany.mockResolvedValue({ count: 0 });

    await expect(removeOrder('missing')).resolves.toBe(false);
  });
});
