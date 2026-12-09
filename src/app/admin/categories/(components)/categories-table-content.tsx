'use client';

import type { FC, ReactNode } from 'react';
import Link from 'next/link';
import { GripVertical } from 'lucide-react';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Pagination } from '@/shared/components/pagination';
import { CategoryIcon } from '@/shared/components/category-icon';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import type { Pagination as PaginationData } from '@/shared/interfaces/pagination.interface';
import type { Category } from '../(services)';
import { CategoriesPerPage } from './categories-per-page';
import { DeleteCategory } from './delete-category';
import { EditCategory } from './edit-category';
import { ShowCategory } from './show-category';
import { useReorderCategories } from './use-reorder-categories';
import styles from './categories-table.module.css';

const MAX_VISIBLE_ALIASES = 3;

type CategoryCellsProps = Readonly<{
  category: Category;
  position: number;
  orderHandle?: ReactNode;
}>;

const CategoryCells: FC<CategoryCellsProps> = ({
  category,
  position,
  orderHandle,
}) => {
  const visibleAliases = category.aliases.slice(0, MAX_VISIBLE_ALIASES);
  const hiddenAliases = category.aliases.length - visibleAliases.length;

  return (
    <>
      <TableCell className={styles.orderCell}>
        <div className={styles.orderContent}>
          {orderHandle}
          <span>{position}</span>
        </div>
      </TableCell>
      <TableCell className={styles.tabletOnly}>
        <Link
          href={ADMIN_ROUTES.CATEGORIES_SHOW(category.id)}
          aria-label={`View ${category.name}`}
          className={styles.iconLink}
        >
          <CategoryIcon
            name={category.icon}
            className={styles.categoryIcon}
          />
        </Link>
      </TableCell>
      <TableCell className={styles.name}>{category.name}</TableCell>
      <TableCell className={styles.slug}>{category.slug}</TableCell>
      <TableCell className={styles.desktopOnly}>
        {category.aliases.length === 0 ? (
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
          <ShowCategory categoryId={category.id} />
          <EditCategory categoryId={category.id} />
          <DeleteCategory categoryId={category.id} />
        </div>
      </TableCell>
    </>
  );
};

type SortableCategoryRowProps = Readonly<{
  category: Category;
  position: number;
  disabled: boolean;
}>;

const SortableCategoryRow: FC<SortableCategoryRowProps> = ({
  category,
  position,
  disabled,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id, disabled });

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
      <CategoryCells
        category={category}
        position={position}
        orderHandle={
          <button
            type="button"
            ref={setActivatorNodeRef}
            className={styles.dragHandle}
            aria-label={`Reorder ${category.name}`}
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
  categories: Category[];
  pagination: PaginationData | null;
  total: number;
  pageSize: number | 'all';
  offset: number;
  canReorder: boolean;
}>;

export const CategoriesTableContent: FC<Props> = ({
  categories,
  pagination,
  total,
  pageSize,
  offset,
  canReorder,
}) => {
  const { items, isSaving, handleDragEnd } = useReorderCategories(
    categories,
    offset,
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
      ? 'Showing 1 of 1 category'
      : `Showing ${start}-${end} of ${total} categories`;

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrapper}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <Table aria-label="Categories">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[64px] md:w-[100px]">Order</TableHead>
                <TableHead className={`${styles.tabletOnly} w-[100px]`}>
                  Icon
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="w-[120px] md:w-[180px]">Slug</TableHead>
                <TableHead className={styles.desktopOnly}>Aliases</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {canReorder ? (
                <SortableContext
                  items={items.map((category) => category.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {items.map((category, index) => (
                    <SortableCategoryRow
                      key={category.id}
                      category={category}
                      position={offset + index + 1}
                      disabled={isSaving}
                    />
                  ))}
                </SortableContext>
              ) : (
                categories.map((category) => (
                  <TableRow key={category.id}>
                    <CategoryCells
                      category={category}
                      position={category.sortOrder}
                    />
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>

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
          <CategoriesPerPage />
        </div>
      </div>
    </div>
  );
};
