import { useShallow } from 'zustand/react/shallow';
import { calculateOrderTotals } from '@/lib/utils';
import type { OrderTotals } from '@/shared/interfaces/order.interface';
import { useOrderStore, type OrderState } from './order-store';

const roundCurrency = (value: number): number => {
  return Math.round(value * 100) / 100;
};

/**
 * Counts the total number of dishes in the order.
 *
 * Sums the `quantity` of every line, so two lines of the same dish with
 * different special instructions are both counted.
 *
 * @param state - Order store state.
 * @returns Total quantity across all lines, or `0` for an empty order.
 *
 * @example
 * const count = selectOrderCount(useOrderStore.getState());
 * console.log(count); // 3
 */
export const selectOrderCount = (state: OrderState): number => {
  return state.lines.reduce((total, line) => total + line.quantity, 0);
};

/**
 * Calculates the order subtotal before discounts and tax.
 *
 * Multiplies each line price by its quantity and rounds the result to two
 * decimals to avoid floating point drift.
 *
 * @param state - Order store state.
 * @returns The rounded subtotal, or `0` for an empty order.
 *
 * @example
 * const subtotal = selectSubtotal(useOrderStore.getState());
 * console.log(subtotal); // 24
 */
export const selectSubtotal = (state: OrderState): number => {
  const subtotal = state.lines.reduce(
    (total, line) => total + line.dish.price * line.quantity,
    0,
  );

  return roundCurrency(subtotal);
};

/**
 * Returns the discount amount for the promo code applied to the order.
 *
 * Delegates to `calculateOrderTotals` with the current subtotal and promo code,
 * so an absent or unknown code yields `0`.
 *
 * @param state - Order store state.
 * @returns The rounded discount amount.
 *
 * @example
 * const discount = selectDiscount(useOrderStore.getState());
 */
export const selectDiscount = (state: OrderState): number => {
  return calculateOrderTotals(selectSubtotal(state), state.promoCode).discount;
};

/**
 * Returns every monetary total of the order.
 *
 * Computes `subtotal`, `discount`, `tax` and `total` from the current lines and
 * promo code using `calculateOrderTotals`. It returns a new object on each call,
 * which is why `useOrderTotals` wraps it with `useShallow`.
 *
 * @param state - Order store state.
 * @returns The order totals.
 *
 * @example
 * const { subtotal, discount, tax, total } = selectOrderTotals(useOrderStore.getState());
 */
export const selectOrderTotals = (state: OrderState): OrderTotals => {
  return calculateOrderTotals(selectSubtotal(state), state.promoCode);
};

/**
 * React hook returning the total quantity in the order.
 *
 * Subscribes the component to the persisted order store and re-renders when
 * the line quantities change. Client-only.
 *
 * @returns Total quantity across all order lines.
 *
 * @example
 * function CartBadge() {
 *   const count = useOrderCount();
 *
 *   return <span>{count}</span>;
 * }
 */
export const useOrderCount = (): number => {
  return useOrderStore(selectOrderCount);
};

/**
 * React hook returning the order totals.
 *
 * Uses `useShallow` so the component only re-renders when one of the computed
 * amounts changes, not on every store update. Client-only.
 *
 * @returns The order `subtotal`, `discount`, `tax` and `total`.
 *
 * @example
 * function OrderSummary() {
 *   const { subtotal, tax, total } = useOrderTotals();
 *
 *   return <p>{formatCurrency(total)}</p>;
 * }
 */
export const useOrderTotals = (): OrderTotals => {
  return useOrderStore(useShallow(selectOrderTotals));
};
