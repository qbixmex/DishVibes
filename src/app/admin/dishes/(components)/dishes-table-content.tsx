'use client';

import type { FC, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { GripVertical, ImageOff } from 'lucide-react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Badge } from '@/components/ui/badge';
import { ToggleSwitch } from '@/shared/components/toggle-switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Pagination } from '@/shared/components/pagination';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import type { DishWithCategory } from '@/shared/interfaces/dish.interface';
import type { Pagination as PaginationData } from '@/shared/interfaces/pagination.interface';
import { formatCurrency } from '@/lib/utils';
import {
  updateDishActiveStateAction,
  updateDishFeaturedStateAction,
} from '../(actions)';
import { DeleteDish } from './delete-dish';
import { DishesPerPage } from './dishes-per-page';
import { EditDish } from './edit-dish';
import { ShowDish } from './show-dish';
import { useReorderDishes } from './use-reorder-dishes';
import styles from './dishes-table.module.css';

const MAX_VISIBLE_ALIASES = 3;

type DishCellsProps = Readonly<{
  dish: DishWithCategory;
  orderHandle?: ReactNode;
}>;

const DishCells: FC<DishCellsProps> = ({ dish, orderHandle }) => {
  const visibleAliases = dish.aliases.slice(0, MAX_VISIBLE_ALIASES);
  const hiddenAliases = dish.aliases.length - visibleAliases.length;

  return (
    <>
      {orderHandle && (
        <TableCell className={styles.orderCell}>{orderHandle}</TableCell>
      )}
      <TableCell className={styles.tabletOnly}>
        <Link
          href={ADMIN_ROUTES.DISHES_SHOW(dish.id)}
          aria-label={`View ${dish.name}`}
          className={styles.imageLink}
        >
          {dish.imageUrl ? (
            <Image
              src={dish.imageUrl}
              alt={dish.name}
              width={48}
              height={48}
              className={styles.image}
            />
          ) : (
            <span className={styles.imagePlaceholder} aria-label="No image">
              <ImageOff aria-hidden="true" />
            </span>
          )}
        </Link>
      </TableCell>
      <TableCell>
        <div className={styles.nameCell}>
          <span className={styles.name}>{dish.name}</span>
          <span className={styles.slug}>{dish.slug}</span>
        </div>
      </TableCell>
      <TableCell className={styles.desktopOnly}>
        {dish.category.name}
      </TableCell>
      <TableCell className={styles.tabletOnly}>{formatCurrency(dish.price)}</TableCell>
      <TableCell className={styles.tabletOnly}>
        <ToggleSwitch
          resource={{ id: dish.id, state: dish.featured }}
          updateResourceStateAction={updateDishFeaturedStateAction}
          label={`Toggle featured for ${dish.name}`}
          errorMessage={`The featured state of ${dish.name} could not be updated`}
        />
      </TableCell>
      <TableCell className={styles.tabletOnly}>
        <ToggleSwitch
          resource={{ id: dish.id, state: dish.isActive }}
          updateResourceStateAction={updateDishActiveStateAction}
          label={`Toggle active for ${dish.name}`}
          errorMessage={`The active state of ${dish.name} could not be updated`}
        />
      </TableCell>
      <TableCell className={styles.desktopOnly}>
        {dish.aliases.length === 0 ? (
          <span className={styles.noAliases}>—</span>
        ) : (
          <div className={styles.aliases}>
            {visibleAliases.map((alias) => (
              <Badge key={alias} variant="secondary" className={styles.alias}>
                {alias}
              </Badge>
            ))}
            {hiddenAliases > 0 && (
              <Badge
                variant="outline"
                className={styles.alias}
                aria-label={`${hiddenAliases} more aliases`}
              >
                +{hiddenAliases}
              </Badge>
            )}
          </div>
        )}
      </TableCell>
      <TableCell>
        <div className={styles.actions}>
          <ShowDish dishId={dish.id} />
          <EditDish dishId={dish.id} />
          <DeleteDish dishId={dish.id} />
        </div>
      </TableCell>
    </>
  );
};

type SortableDishRowProps = Readonly<{
  dish: DishWithCategory;
  disabled: boolean;
}>;

const SortableDishRow: FC<SortableDishRowProps> = ({ dish, disabled }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: dish.id, disabled });

  return (
    <TableRow
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={isDragging ? styles.dragging : undefined}
      data-dragging={isDragging}
    >
      <DishCells
        dish={dish}
        orderHandle={
          <button
            type="button"
            ref={setActivatorNodeRef}
            className={styles.dragHandle}
            aria-label={`Reorder ${dish.name}`}
            disabled={disabled}
            {...attributes}
            {...listeners}
          >
            <GripVertical aria-hidden="true" />
          </button>
        }
      />
    </TableRow>
  );
};

type Props = Readonly<{
  dishes: DishWithCategory[];
  pagination: PaginationData | null;
  total: number;
  pageSize: number | 'all';
  hasCategory: boolean;
  reorderCategoryId: string | null;
}>;

export const DishesTableContent: FC<Props> = ({
  dishes,
  pagination,
  total,
  pageSize,
  hasCategory,
  reorderCategoryId,
}) => {
  const { items, isSaving, handleDragEnd } = useReorderDishes(
    dishes,
    reorderCategoryId ?? '',
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const currentPage = pagination?.currentPage ?? 1;
  const start =
    pageSize === 'all' ? 1 : (currentPage - 1) * pageSize + 1;
  const end =
    pageSize === 'all' ? total : Math.min(currentPage * pageSize, total);
  const summary =
    total === 1
      ? 'Showing 1 of 1 dish'
      : `Showing ${start}-${end} of ${total} dishes`;

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrapper}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <Table aria-label="Dishes">
            <TableHeader>
              <TableRow>
                {reorderCategoryId && (
                  <TableHead className="w-[48px]">
                    <span className="sr-only">Reorder</span>
                  </TableHead>
                )}
                <TableHead className={`${styles.tabletOnly} w-[72px]`}>
                  Image
                </TableHead>
                <TableHead>Dish</TableHead>
                <TableHead className={styles.desktopOnly}>Category</TableHead>
                <TableHead className={styles.tabletOnly}>Price</TableHead>
                <TableHead className={styles.tabletOnly}>Featured</TableHead>
                <TableHead className={styles.tabletOnly}>Active</TableHead>
                <TableHead className={styles.desktopOnly}>Aliases</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reorderCategoryId ? (
                <SortableContext
                  items={items.map((dish) => dish.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {items.map((dish) => (
                    <SortableDishRow
                      key={dish.id}
                      dish={dish}
                      disabled={isSaving}
                    />
                  ))}
                </SortableContext>
              ) : (
                dishes.map((dish) => (
                  <TableRow key={dish.id}>
                    <DishCells dish={dish} />
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>

      {!reorderCategoryId && (
        <div className={styles.footer}>
          <p className={styles.summary} aria-live="polite">
            {summary}
          </p>
          <div className={styles.footerPagination}>
            {pagination && pagination.totalPages > 1 && (
              <Pagination totalPages={pagination.totalPages} />
            )}
          </div>
          <div className={styles.footerPerPage}>
            <DishesPerPage hasCategory={hasCategory} />
          </div>
        </div>
      )}
    </div>
  );
};
