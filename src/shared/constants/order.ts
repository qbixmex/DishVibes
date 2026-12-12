import type {
  FulfillmentType,
  OrderStatus,
} from '@/shared/interfaces/order.interface';

/** Minimum quantity allowed for a single order line. */
export const MIN_QUANTITY = 1;

/** Maximum quantity allowed for a single order line. */
export const MAX_QUANTITY = 20;

/** Sales tax applied to the order subtotal after discounts. */
export const TAX_RATE = 0.0825;

/** Mocked promo codes: code -> discount rate applied to the subtotal. */
export const PROMO_CODES: Record<string, number> = {
  DISH10: 0.1,
  WELCOME5: 0.05,
};

/** Local storage key used by the persisted order store. */
export const ORDER_STORAGE_KEY = 'dish-vibes:order';

/** Persisted order schema version, bump it when the stored shape changes. */
export const ORDER_STORAGE_VERSION = 1;

/** Statuses an order can have, in workflow order. */
export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'completed',
  'cancelled',
] as const satisfies readonly OrderStatus[];

/** Statuses the admin can move an order to. New orders always start pending. */
export const ORDER_STATUS_OPTIONS = [
  'confirmed',
  'preparing',
  'ready',
  'completed',
  'cancelled',
] as const satisfies readonly Exclude<OrderStatus, 'pending'>[];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

/** Orders that cannot be edited anymore. */
export const READ_ONLY_ORDER_STATUSES: readonly OrderStatus[] = [
  'completed',
  'cancelled',
];

export const isOrderEditable = (status: OrderStatus): boolean =>
  !READ_ONLY_ORDER_STATUSES.includes(status);

export const isOrderStatus = (value: unknown): value is OrderStatus =>
  typeof value === 'string' &&
  (ORDER_STATUSES as readonly string[]).includes(value);

/** Fulfillment types supported by the checkout. */
export const FULFILLMENT_TYPES = [
  'pickup',
  'delivery',
] as const satisfies readonly FulfillmentType[];

export const FULFILLMENT_LABELS: Record<FulfillmentType, string> = {
  pickup: 'Pickup',
  delivery: 'Delivery',
};

export type OrdersPerPage = 10 | 25 | 50 | 100 | 'all';

export const DEFAULT_ORDERS_PER_PAGE: OrdersPerPage = 10;

export const ORDERS_PER_PAGE_OPTIONS: readonly OrdersPerPage[] = [
  10,
  25,
  50,
  100,
  'all',
];

/** Duration of the emerald pulse applied to a newly created order row. */
export const NEW_ORDER_HIGHLIGHT_MS = 5_000;

/** How recent an order must be to be highlighted when the table renders. */
export const NEW_ORDER_RECENCY_WINDOW_MS = 15_000;

/**
 * Returns true when an order was created recently enough to be highlighted in
 * the admin table. Accepts Date objects and serialized date strings.
 */
export const isNewlyCreatedOrder = (
  createdAt: Date | string,
  now: number = Date.now(),
): boolean => {
  const created =
    createdAt instanceof Date
      ? createdAt.getTime()
      : new Date(createdAt).getTime();

  if (Number.isNaN(created)) return false;

  const age = now - created;

  // Allow a small clock skew between the database and the app server.
  return age >= -5_000 && age <= NEW_ORDER_RECENCY_WINDOW_MS;
};

export const resolveOrdersPerPage = (value: unknown): OrdersPerPage => {
  if (typeof value === 'number') {
    return ORDERS_PER_PAGE_OPTIONS.includes(value as OrdersPerPage)
      ? (value as OrdersPerPage)
      : DEFAULT_ORDERS_PER_PAGE;
  }

  if (typeof value !== 'string') return DEFAULT_ORDERS_PER_PAGE;

  const normalized = value.trim().toLowerCase();

  if (!normalized) return DEFAULT_ORDERS_PER_PAGE;
  if (normalized === 'all') return 'all';

  const numeric = Number(normalized);

  return Number.isInteger(numeric) &&
    ORDERS_PER_PAGE_OPTIONS.includes(numeric as OrdersPerPage)
    ? (numeric as OrdersPerPage)
    : DEFAULT_ORDERS_PER_PAGE;
};
