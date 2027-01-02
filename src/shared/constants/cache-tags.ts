export const CATEGORIES_CACHE_TAG = 'admin-categories';

/**
 * Builds the cache tag for a single category.
 *
 * Used together with `CATEGORIES_CACHE_TAG` so mutating one category can
 * invalidate its detail entry without forcing the whole list to reload.
 *
 * @param id - Category id.
 * @returns The cache tag for that category, e.g. `admin-category-<id>`.
 *
 * @example
 * updateTag(categoryCacheTag(categoryId));
 */
export const categoryCacheTag = (id: string): string => `admin-category-${id}`;

export const DISHES_CACHE_TAG = 'admin-dishes';

/**
 * Builds the cache tag for a single dish.
 *
 * Pair it with `DISHES_CACHE_TAG` when a dish mutation must also invalidate
 * the cached dish detail entry.
 *
 * @param id - Dish id.
 * @returns The cache tag for that dish, e.g. `admin-dish-<id>`.
 *
 * @example
 * updateTag(dishCacheTag(dishId));
 */
export const dishCacheTag = (id: string): string => `admin-dish-${id}`;

export const ORDERS_CACHE_TAG = 'admin-orders';

/**
 * Builds the cache tag for a single order.
 *
 * Used by the order status and delete actions to invalidate the cached order
 * details in addition to the orders list tag.
 *
 * @param id - Order id.
 * @returns The cache tag for that order, e.g. `admin-order-<id>`.
 *
 * @example
 * updateTag(orderCacheTag(orderId));
 */
export const orderCacheTag = (id: string): string => `admin-order-${id}`;

export const MAILS_CACHE_TAG = 'admin-mails';

/**
 * Builds the cache tag for a single contact message.
 *
 * The admin mail actions call `updateTag` with this tag after deleting a mail
 * or changing its read state, so `/admin/mails/[id]` re-renders with fresh data.
 *
 * @param id - Contact message id.
 * @returns The cache tag for that mail, e.g. `admin-mail-<id>`.
 *
 * @example
 * updateTag(MAILS_CACHE_TAG);
 * updateTag(mailCacheTag(mailId));
 */
export const mailCacheTag = (id: string): string => `admin-mail-${id}`;
