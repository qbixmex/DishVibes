'use client';

import { useState, type FC } from 'react';
import { useWatch } from 'react-hook-form';
import { Loader2, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { calculateOrderTotals, formatCurrency } from '@/lib/utils';
import {
  FULFILLMENT_LABELS,
  FULFILLMENT_TYPES,
  MAX_QUANTITY,
  MIN_QUANTITY,
} from '@/shared/constants/order';
import type {
  OrderDetails,
  OrderDishOption,
} from '@/shared/interfaces/order.interface';
import { useEditOrder } from './use-edit-order';
import styles from './order-form.module.css';

type Props = Readonly<{
  order: OrderDetails;
  dishOptions: OrderDishOption[];
}>;

type LineReference = Readonly<{
  lineId?: string;
  dishId?: string | null;
  quantity?: number;
}>;

const resolveLine = (
  line: LineReference,
  order: OrderDetails,
  dishOptions: OrderDishOption[],
) => {
  const orderItem = line.lineId
    ? order.items.find((item) => item.id === line.lineId)
    : undefined;

  if (orderItem) {
    return {
      name: orderItem.dishName,
      price: orderItem.unitPrice,
      instructions: orderItem.specialInstructions,
      existing: true,
    };
  }

  const dish = dishOptions.find((option) => option.id === line.dishId);

  return {
    name: dish?.name ?? 'Unknown dish',
    price: dish?.price ?? 0,
    instructions: '',
    existing: false,
  };
};

export const EditOrderForm: FC<Props> = ({ order, dishOptions }) => {
  const { form, fieldArray, onSubmit, router } = useEditOrder(order);
  const { fields, append, remove } = fieldArray;
  const [selectedDishId, setSelectedDishId] = useState('');
  const [newQuantity, setNewQuantity] = useState('1');
  const fulfillment = useWatch({
    control: form.control,
    name: 'fulfillment',
  });
  const watchedLines =
    useWatch({ control: form.control, name: 'lines' }) ?? [];
  const { errors } = form.formState;

  const subtotal = watchedLines.reduce((sum, line) => {
    const resolved = resolveLine(line, order, dishOptions);
    const quantity = Number(line.quantity) || 0;

    return sum + resolved.price * quantity;
  }, 0);
  const totals = calculateOrderTotals(subtotal, order.promoCode);

  const handleAddLine = () => {
    const dish = dishOptions.find((option) => option.id === selectedDishId);

    if (!dish) return;

    const quantity = Math.min(
      MAX_QUANTITY,
      Math.max(MIN_QUANTITY, Math.trunc(Number(newQuantity)) || MIN_QUANTITY),
    );

    append({ dishId: dish.id, quantity });
    setSelectedDishId('');
    setNewQuantity('1');
  };

  return (
    <form
      className={styles.form}
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Customer</h2>
            <p className={styles.sectionHint}>
              Contact and delivery details for this order.
            </p>
          </div>
          <Badge variant="outline">Order {order.orderNumber}</Badge>
        </header>

        <div className={styles.fieldRow}>
          <Field data-invalid={Boolean(errors.customerName)}>
            <FieldLabel htmlFor="customerName">Full name</FieldLabel>
            <Input
              id="customerName"
              autoComplete="name"
              aria-invalid={Boolean(errors.customerName)}
              {...form.register('customerName')}
            />
            {errors.customerName && (
              <FieldError errors={[errors.customerName]} />
            )}
          </Field>

          <Field data-invalid={Boolean(errors.customerPhone)}>
            <FieldLabel htmlFor="customerPhone">Phone</FieldLabel>
            <Input
              id="customerPhone"
              type="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.customerPhone)}
              {...form.register('customerPhone')}
            />
            {errors.customerPhone && (
              <FieldError errors={[errors.customerPhone]} />
            )}
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.customerEmail)}>
          <FieldLabel htmlFor="customerEmail">Email (optional)</FieldLabel>
          <Input
            id="customerEmail"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.customerEmail)}
            {...form.register('customerEmail')}
          />
          <FieldDescription>
            Used only to send the order confirmation.
          </FieldDescription>
          {errors.customerEmail && (
            <FieldError errors={[errors.customerEmail]} />
          )}
        </Field>

        <div className={styles.fieldRow}>
          <Field data-invalid={Boolean(errors.fulfillment)}>
            <FieldLabel htmlFor="fulfillment">Order type</FieldLabel>
            <NativeSelect
              id="fulfillment"
              aria-invalid={Boolean(errors.fulfillment)}
              {...form.register('fulfillment')}
            >
              {FULFILLMENT_TYPES.map((option) => (
                <NativeSelectOption key={option} value={option}>
                  {FULFILLMENT_LABELS[option]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            {errors.fulfillment && (
              <FieldError errors={[errors.fulfillment]} />
            )}
          </Field>

          {fulfillment === 'delivery' && (
            <Field data-invalid={Boolean(errors.address)}>
              <FieldLabel htmlFor="address">Delivery address</FieldLabel>
              <Input
                id="address"
                autoComplete="street-address"
                aria-invalid={Boolean(errors.address)}
                {...form.register('address')}
              />
              {errors.address && <FieldError errors={[errors.address]} />}
            </Field>
          )}
        </div>

        <Field data-invalid={Boolean(errors.notes)}>
          <FieldLabel htmlFor="notes">Order notes (optional)</FieldLabel>
          <Textarea
            id="notes"
            rows={3}
            maxLength={250}
            aria-invalid={Boolean(errors.notes)}
            {...form.register('notes')}
          />
          {errors.notes && <FieldError errors={[errors.notes]} />}
        </Field>
      </section>

      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Items</h2>
            <p className={styles.sectionHint}>
              Change quantities, remove lines or add another dish. Prices are
              refreshed from the menu when you save.
            </p>
          </div>
        </header>

        <div className={styles.lines}>
          {fields.map((field, index) => {
            const line = watchedLines[index] ?? field;
            const resolved = resolveLine(line, order, dishOptions);
            const quantity = Number(line.quantity) || 0;
            const quantityError = errors.lines?.[index]?.quantity;

            return (
              <div key={field.id} className={styles.line}>
                <div className={styles.lineInfo}>
                  <div className={styles.lineNameRow}>
                    <span className={styles.lineName}>{resolved.name}</span>
                    {!resolved.existing && (
                      <Badge variant="secondary">New</Badge>
                    )}
                  </div>
                  {resolved.instructions && (
                    <span className={styles.instructions}>
                      {resolved.instructions}
                    </span>
                  )}
                  <span className={styles.unitPrice}>
                    {formatCurrency(resolved.price)} each
                  </span>
                </div>

                <div className={styles.lineQuantity}>
                  <label
                    htmlFor={`line-quantity-${field.id}`}
                    className="visually-hidden"
                  >
                    Quantity for {resolved.name}
                  </label>
                  <Input
                    id={`line-quantity-${field.id}`}
                    type="number"
                    min={MIN_QUANTITY}
                    max={MAX_QUANTITY}
                    aria-invalid={Boolean(quantityError)}
                    {...form.register(`lines.${index}.quantity`, {
                      valueAsNumber: true,
                    })}
                  />
                  {quantityError && (
                    <FieldError errors={[quantityError]} />
                  )}
                </div>

                <span className={styles.lineTotal}>
                  {formatCurrency(resolved.price * quantity)}
                </span>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${resolved.name}`}
                  disabled={fields.length <= 1}
                  onClick={() => remove(index)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            );
          })}
        </div>

        <div className={styles.addLine}>
          <NativeSelect
            aria-label="Dish to add"
            value={selectedDishId}
            onChange={(event) => setSelectedDishId(event.target.value)}
          >
            <NativeSelectOption value="">Choose a dish</NativeSelectOption>
            {dishOptions.map((dish) => (
              <NativeSelectOption key={dish.id} value={dish.id}>
                {dish.name} · {dish.categoryName} ·{' '}
                {formatCurrency(dish.price)}
              </NativeSelectOption>
            ))}
          </NativeSelect>

          <Input
            aria-label="Quantity to add"
            type="number"
            min={MIN_QUANTITY}
            max={MAX_QUANTITY}
            value={newQuantity}
            className={styles.newQuantity}
            onChange={(event) => setNewQuantity(event.target.value)}
          />

          <Button
            type="button"
            variant="outline"
            onClick={handleAddLine}
            disabled={!selectedDishId}
          >
            Add dish
          </Button>
        </div>

        {errors.lines?.root?.message && (
          <p className={styles.linesError}>{errors.lines.root.message}</p>
        )}
      </section>

      <section className={styles.summary} aria-label="Totals preview">
        <h2 className={styles.sectionTitle}>Totals preview</h2>
        <div className={styles.totalRow}>
          <span>Subtotal</span>
          <span>{formatCurrency(totals.subtotal)}</span>
        </div>
        {totals.discount > 0 && (
          <div className={styles.totalRow}>
            <span>
              Discount{order.promoCode ? ` (${order.promoCode})` : ''}
            </span>
            <span>-{formatCurrency(totals.discount)}</span>
          </div>
        )}
        <div className={styles.totalRow}>
          <span>Tax</span>
          <span>{formatCurrency(totals.tax)}</span>
        </div>
        <div className={styles.grandTotalRow}>
          <span>Total</span>
          <span>{formatCurrency(totals.total)}</span>
        </div>
        <p className={styles.sectionHint}>
          The server recalculates the totals with the current menu prices when
          the order is saved.
        </p>
      </section>

      <div className={styles.actions}>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => router.back()}
        >
          cancel
        </Button>
        <Button
          type="submit"
          size="lg"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            <span className={styles.submitContent}>
              Updating
              <Loader2 className={styles.spinner} aria-hidden="true" />
            </span>
          ) : (
            'update'
          )}
        </Button>
      </div>
    </form>
  );
};
