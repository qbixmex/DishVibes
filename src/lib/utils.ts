import { PROMO_CODES, TAX_RATE } from "@/shared/constants/order";
import type { OrderTotals } from "@/shared/interfaces/order.interface";

export { cn } from "cn";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/**
 * Formats a number as US dollars.
 *
 * Uses a shared `Intl.NumberFormat` configured for `en-US` and `USD`, so values
 * always include the currency symbol, thousands separators and two decimals.
 * The input is not rounded or validated.
 *
 * @param value - Amount to format, in dollars.
 * @returns The amount formatted as US currency.
 *
 * @example
 * formatCurrency(12.95); // "$12.95"
 * formatCurrency(1234.5); // "$1,234.50"
 */
export const formatCurrency = (value: number): string => {
  return currencyFormatter.format(value);
};

/**
 * Resolves after a delay, simulating an asynchronous request.
 *
 * The delay is expressed in seconds and converted to milliseconds internally.
 * It is a plain timer wrapper with no cancellation support, so it is mostly
 * useful for demos and loading-state development.
 *
 * @param [time=1] - Delay in seconds.
 * @returns Promise that resolves once the delay has elapsed.
 *
 * @example
 * await sleep(2); // waits 2 seconds
 */
export const sleep = (time: number = 1): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, time * 1000));
};

const roundCurrency = (value: number): number => {
  return Math.round(value * 100) / 100;
};

/**
 * Calculates the order totals from a subtotal and an optional promo code.
 *
 * The promo code is looked up in `PROMO_CODES`; unknown codes produce a zero
 * discount instead of an error. Tax is applied with `TAX_RATE` on the
 * discounted amount, and every value is rounded to two decimals. The function
 * is pure, so it can run on the server or the client.
 *
 * @param subtotal - Sum of the order lines before discounts.
 * @param [promoCode=null] - Optional promo code applied to the subtotal.
 * @returns The `subtotal`, `discount`, `tax` and `total` amounts.
 *
 * @example
 * calculateOrderTotals(24, 'DISH10');
 * // { subtotal: 24, discount: 2.4, tax: 1.78, total: 23.38 }
 */
export const calculateOrderTotals = (
  subtotal: number,
  promoCode: string | null = null,
): OrderTotals => {
  const discountRate = promoCode ? (PROMO_CODES[promoCode] ?? 0) : 0;
  const discount = roundCurrency(subtotal * discountRate);
  const tax = roundCurrency((subtotal - discount) * TAX_RATE);

  return {
    subtotal: roundCurrency(subtotal),
    discount,
    tax,
    total: roundCurrency(subtotal - discount + tax),
  };
};
