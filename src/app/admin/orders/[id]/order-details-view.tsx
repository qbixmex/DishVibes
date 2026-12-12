import type { FC } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { Pencil } from 'lucide-react';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ErrorHandler } from '@/shared/components/error-handler';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import {
  FULFILLMENT_LABELS,
  isOrderEditable,
} from '@/shared/constants/order';
import { formatCurrency } from '@/lib/utils';
import { fetchOrderAction } from '../(actions)';
import { DeleteOrder } from '../(components)/delete-order';
import { OrderStatusControl } from '../(components)/order-status-control';
import styles from './order-details-view.module.css';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

const FALLBACK = 'N/A';

export const OrderDetailsView: FC<Props> = async ({ params }) => {
  const orderId = (await params).id;
  const response = await fetchOrderAction(orderId);

  if (!response.ok || !response.order) {
    redirect(
      `${ADMIN_ROUTES.ORDERS}?error=${encodeURIComponent(response.message)}`,
    );
  }

  const order = response.order;
  const editable = isOrderEditable(order.status);

  return (
    <>
      <ErrorHandler />
      <div className={styles.page}>
        <Card className={styles.card}>
          <CardHeader>
            <CardTitle className={styles.title}>
              Order <span className={styles.orderNumber}>{order.orderNumber}</span>
            </CardTitle>
            <CardAction>
              <div className={styles.headerActions}>
                {editable && (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Link
                          href={ADMIN_ROUTES.ORDERS_EDIT(order.id)}
                          aria-label="Edit order"
                          className={buttonVariants({
                            variant: 'outline',
                            size: 'icon',
                          })}
                        >
                          <Pencil aria-hidden="true" />
                        </Link>
                      }
                    />
                    <TooltipContent side="left">edit</TooltipContent>
                  </Tooltip>
                )}
                <DeleteOrder
                  orderId={order.id}
                  orderNumber={order.orderNumber}
                  redirectTo={ADMIN_ROUTES.ORDERS}
                />
              </div>
            </CardAction>
          </CardHeader>

          <CardContent className={styles.content}>
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Status</h2>
                <OrderStatusControl
                  key={order.status}
                  orderId={order.id}
                  orderNumber={order.orderNumber}
                  status={order.status}
                />
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Customer</h2>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableHead className={styles.label}>Name:</TableHead>
                    <TableCell>{order.customerName || FALLBACK}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Phone:</TableHead>
                    <TableCell>{order.customerPhone || FALLBACK}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Email:</TableHead>
                    <TableCell>{order.customerEmail || FALLBACK}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Type:</TableHead>
                    <TableCell>
                      {FULFILLMENT_LABELS[order.fulfillment]}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Address:</TableHead>
                    <TableCell>{order.address || FALLBACK}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Notes:</TableHead>
                    <TableCell>{order.notes || FALLBACK}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead className={styles.label}>Promo code:</TableHead>
                    <TableCell>
                      {order.promoCode ? (
                        <Badge variant="secondary">{order.promoCode}</Badge>
                      ) : (
                        FALLBACK
                      )}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Items</h2>
              <div className={styles.tableWrapper}>
                <Table aria-label="Order items">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Dish</TableHead>
                      <TableHead>Unit price</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Line total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className={styles.nameCell}>
                            {item.dishId ? (
                              <Link
                                href={ADMIN_ROUTES.DISHES_SHOW(item.dishId)}
                                className={styles.dishLink}
                              >
                                {item.dishName}
                              </Link>
                            ) : (
                              <span className={styles.name}>
                                {item.dishName}
                              </span>
                            )}
                            {item.specialInstructions && (
                              <span className={styles.instructions}>
                                {item.specialInstructions}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatCurrency(item.unitPrice)}
                        </TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Totals</h2>
              <div className={styles.totals}>
                <div className={styles.totalRow}>
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className={styles.totalRow}>
                    <span>
                      Discount
                      {order.promoCode ? ` (${order.promoCode})` : ''}
                    </span>
                    <span>-{formatCurrency(order.discount)}</span>
                  </div>
                )}
                <div className={styles.totalRow}>
                  <span>Tax</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
                <div className={styles.grandTotalRow}>
                  <span>Total</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </section>

            <section className={styles.timestamps}>
              <p>
                <span className={styles.label}>Created at:</span>{' '}
                {format(new Date(order.createdAt), 'PPP p', { locale: enUS })}
              </p>
              <p>
                <span className={styles.label}>Updated at:</span>{' '}
                {format(new Date(order.updatedAt), 'PPP p', { locale: enUS })}
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
