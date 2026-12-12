import type { Prisma } from '@/generated/prisma/client';
import { prisma } from '@/lib/prisma';
import type {
  FulfillmentType,
  OrderDetails,
  OrderDishOption,
  OrderItem,
  OrderStatus,
  OrderSummary,
  OrderTotals,
} from '@/shared/interfaces/order.interface';

export const ORDERS_PER_PAGE = 10;

const orderBaseSelect = {
  id: true,
  orderNumber: true,
  status: true,
  customerName: true,
  customerPhone: true,
  customerEmail: true,
  fulfillment: true,
  address: true,
  notes: true,
  promoCode: true,
  subtotal: true,
  discount: true,
  tax: true,
  total: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.OrderSelect;

const orderSummarySelect = {
  ...orderBaseSelect,
  _count: { select: { items: true } },
} satisfies Prisma.OrderSelect;

const orderDetailsSelect = {
  ...orderBaseSelect,
  items: {
    select: {
      id: true,
      dishId: true,
      dishName: true,
      unitPrice: true,
      quantity: true,
      specialInstructions: true,
      position: true,
    },
    orderBy: { position: 'asc' as const },
  },
} satisfies Prisma.OrderSelect;

type SelectedOrderBase = Prisma.OrderGetPayload<{
  select: typeof orderBaseSelect;
}>;
type SelectedOrderSummary = Prisma.OrderGetPayload<{
  select: typeof orderSummarySelect;
}>;
type SelectedOrderDetails = Prisma.OrderGetPayload<{
  select: typeof orderDetailsSelect;
}>;
type SelectedOrderItem = SelectedOrderDetails['items'][number];

const toOrderBase = (
  order: SelectedOrderBase,
): Omit<OrderDetails, 'items'> => ({
  ...order,
  status: order.status as OrderStatus,
  fulfillment: order.fulfillment as FulfillmentType,
  subtotal: Number(order.subtotal),
  discount: Number(order.discount),
  tax: Number(order.tax),
  total: Number(order.total),
});

const toOrderItem = (item: SelectedOrderItem): OrderItem => ({
  ...item,
  unitPrice: Number(item.unitPrice),
});

const toOrderSummary = (order: SelectedOrderSummary): OrderSummary => {
  const { _count, ...base } = order;

  return {
    ...toOrderBase(base),
    itemCount: _count.items,
  };
};

const toOrderDetails = (order: SelectedOrderDetails): OrderDetails => {
  const { items, ...base } = order;

  return {
    ...toOrderBase(base),
    items: items.map(toOrderItem),
  };
};

export type OrdersQuery = Readonly<{
  searchTerm?: string;
  status?: OrderStatus;
  page?: number;
  take?: number | 'all';
}>;

export type OrdersPageResult = Readonly<{
  orders: OrderSummary[];
  currentPage: number;
  totalPages: number;
  total: number;
}>;

export const findOrders = async ({
  searchTerm = '',
  status,
  page = 1,
  take = ORDERS_PER_PAGE,
}: OrdersQuery = {}): Promise<OrdersPageResult> => {
  const term = searchTerm.trim();

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(term
      ? {
          OR: [
            { orderNumber: { contains: term, mode: 'insensitive' } },
            { customerName: { contains: term, mode: 'insensitive' } },
            { customerPhone: { contains: term } },
            { customerEmail: { contains: term, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  let total = 0;
  let totalPages = 1;
  let currentPage = 1;

  if (take !== 'all') {
    total = await prisma.order.count({ where });

    totalPages = Math.max(1, Math.ceil(total / take));
    currentPage = Math.min(Math.max(page, 1), totalPages);
  }

  const orders = await prisma.order.findMany({
    where,
    select: orderSummarySelect,
    orderBy: [{ createdAt: 'desc' }, { orderNumber: 'desc' }],
    ...(take === 'all' ? {} : { skip: (currentPage - 1) * take, take }),
  });

  if (take === 'all') {
    total = orders.length;
  }

  return {
    orders: orders.map(toOrderSummary),
    currentPage,
    totalPages,
    total,
  };
};

export const findOrderById = async (id: string): Promise<OrderDetails | null> => {
  const order = await prisma.order.findUnique({
    where: { id },
    select: orderDetailsSelect,
  });

  return order ? toOrderDetails(order) : null;
};

export const findOrderDishOptions = async (): Promise<OrderDishOption[]> => {
  const dishes = await prisma.dish.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      price: true,
      category: { select: { name: true, sortOrder: true } },
    },
    orderBy: [
      { category: { sortOrder: 'asc' } },
      { sortOrder: 'asc' },
      { name: 'asc' },
    ],
  });

  return dishes.map((dish) => ({
    id: dish.id,
    name: dish.name,
    price: Number(dish.price),
    categoryName: dish.category.name,
  }));
};

export type OrderDishSnapshotRow = Readonly<{
  id: string;
  name: string;
  price: number;
  isActive: boolean;
}>;

export const findDishSnapshotsByIds = async (
  ids: string[],
): Promise<OrderDishSnapshotRow[]> => {
  if (ids.length === 0) return [];

  const dishes = await prisma.dish.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, price: true, isActive: true },
  });

  return dishes.map((dish) => ({
    id: dish.id,
    name: dish.name,
    price: Number(dish.price),
    isActive: dish.isActive,
  }));
};

export type UpdateOrderLineRecord = Readonly<{
  dishId: string | null;
  dishName: string;
  unitPrice: number;
  quantity: number;
  specialInstructions: string;
  position: number;
}>;

export type UpdateOrderRecord = Readonly<{
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  fulfillment: FulfillmentType;
  address: string | null;
  notes: string | null;
  promoCode: string | null;
  totals: OrderTotals;
  lines: UpdateOrderLineRecord[];
}>;

export const updateOrderRecord = async (
  id: string,
  data: UpdateOrderRecord,
): Promise<OrderDetails | null> => {
  const order = await prisma.order.update({
    where: { id },
    data: {
      customerName: data.customerName.trim(),
      customerPhone: data.customerPhone.trim(),
      customerEmail: data.customerEmail?.trim() || null,
      fulfillment: data.fulfillment,
      address: data.address?.trim() || null,
      notes: data.notes?.trim() || null,
      promoCode: data.promoCode,
      subtotal: data.totals.subtotal.toFixed(2),
      discount: data.totals.discount.toFixed(2),
      tax: data.totals.tax.toFixed(2),
      total: data.totals.total.toFixed(2),
      items: {
        deleteMany: {},
        create: data.lines.map((line) => ({
          dishId: line.dishId,
          dishName: line.dishName.trim(),
          unitPrice: line.unitPrice.toFixed(2),
          quantity: line.quantity,
          specialInstructions: line.specialInstructions.trim(),
          position: line.position,
        })),
      },
    },
    select: orderDetailsSelect,
  });

  return order ? toOrderDetails(order) : null;
};

export const updateOrderStatusRecord = async (
  id: string,
  status: OrderStatus,
): Promise<OrderDetails | null> => {
  const order = await prisma.order.update({
    where: { id },
    data: { status },
    select: orderDetailsSelect,
  });

  return order ? toOrderDetails(order) : null;
};

export const removeOrder = async (id: string): Promise<boolean> => {
  const { count } = await prisma.order.deleteMany({ where: { id } });

  return count > 0;
};
