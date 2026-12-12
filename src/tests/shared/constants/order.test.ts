import {
  isNewlyCreatedOrder,
  NEW_ORDER_RECENCY_WINDOW_MS,
} from '@/shared/constants/order';

describe('Tests on isNewlyCreatedOrder()', () => {
  const now = Date.now();

  test('Should accept a recent Date instance', () => {
    expect(isNewlyCreatedOrder(new Date(now - 1_000), now)).toBe(true);
  });

  test('Should accept a recent serialized date', () => {
    expect(
      isNewlyCreatedOrder(new Date(now - 1_000).toISOString(), now),
    ).toBe(true);
  });

  test('Should reject an order outside the recency window', () => {
    expect(
      isNewlyCreatedOrder(
        new Date(now - NEW_ORDER_RECENCY_WINDOW_MS - 1_000),
        now,
      ),
    ).toBe(false);
  });

  test('Should reject a date too far in the future', () => {
    expect(isNewlyCreatedOrder(new Date(now + 60_000), now)).toBe(false);
  });

  test('Should tolerate a small clock skew', () => {
    expect(isNewlyCreatedOrder(new Date(now + 1_000), now)).toBe(true);
  });

  test('Should reject an invalid date', () => {
    expect(isNewlyCreatedOrder('not-a-date', now)).toBe(false);
  });
});
