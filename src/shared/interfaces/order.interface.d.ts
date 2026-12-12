import type { StaticDish } from "./dish.interface";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export type FulfillmentType = "pickup" | "delivery";

/**
 * The dish fields kept on an order line so the orders page can render
 * without fetching the dish again. Prices are re-validated on checkout.
 */
export type OrderDishSnapshot = Pick<
  StaticDish,
  "id" | "name" | "slug" | "imageUrl" | "description" | "price"
>;

export interface OrderLine {
  /** Unique identifier of the order line. */
  lineId: string;
  /** Identifier of the dish the line refers to. */
  dishId: string;
  /** Number of units of the dish. */
  quantity: number;
  /** Special instructions for this line, empty when there are none. */
  specialInstructions: string;
  /** StaticDish data used for display. */
  dish: OrderDishSnapshot;
}

export interface OrderTotals {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

/** Order line persisted in the database, with a snapshot of the dish. */
export interface OrderItem {
  id: string;
  dishId: string | null;
  dishName: string;
  unitPrice: number;
  quantity: number;
  specialInstructions: string;
  position: number;
}

interface OrderBase {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  fulfillment: FulfillmentType;
  address: string | null;
  notes: string | null;
  promoCode: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  createdAt: Date;
  updatedAt: Date;
}

/** Order row used by the admin list. */
export interface OrderSummary extends OrderBase {
  itemCount: number;
}

/** Order row used by the admin details and edit views. */
export interface OrderDetails extends OrderBase {
  items: OrderItem[];
}

/** Active dish available to add to an order from the admin panel. */
export interface OrderDishOption {
  id: string;
  name: string;
  price: number;
  categoryName: string;
}
