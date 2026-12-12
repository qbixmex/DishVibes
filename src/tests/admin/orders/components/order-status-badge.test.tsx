import { render, screen } from '@testing-library/react';
import {
  ORDER_STATUS_CLASSES,
  OrderStatusBadge,
} from '@/app/admin/orders/(components)/order-status-badge';
import styles from '@/app/admin/orders/(components)/order-status.module.css';
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
} from '@/shared/constants/order';

describe('Tests on <OrderStatusBadge /> component', () => {
  test.each(ORDER_STATUSES)(
    'Should render the %s label with its status color',
    (status) => {
      render(<OrderStatusBadge status={status} />);

      const badge = screen.getByText(ORDER_STATUS_LABELS[status]);

      expect(badge).toBeVisible();
      expect(badge).toHaveClass(styles.badge);
      expect(badge).toHaveClass(ORDER_STATUS_CLASSES[status]);
    },
  );

  test('Should use a different color class for every status', () => {
    const classes = new Set(
      ORDER_STATUSES.map((status) => ORDER_STATUS_CLASSES[status]),
    );

    expect(classes.size).toBe(ORDER_STATUSES.length);
  });
});
