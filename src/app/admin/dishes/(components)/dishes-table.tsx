import type { FC } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { resolveDishesPerPage } from '@/shared/constants/dish';
import type { DishWithCategory } from '@/shared/interfaces/dish.interface';
import { fetchCategoryDishesAction, fetchDishesAction } from '../(actions)';
import { DishesTableContent } from './dishes-table-content';
import styles from './dishes-table.module.css';

type Props = Readonly<{
  query: string;
  currentPage: string;
  category: string;
  featured: string;
  perPage: string;
}>;

const dishesKey = (dishes: DishWithCategory[]): string =>
  dishes
    .map((dish) => `${dish.id}:${dish.featured}:${dish.isActive}`)
    .join('|');

const NoDishes: FC = () => (
  <Empty className={styles.empty}>
    <EmptyHeader>
      <EmptyMedia variant="icon" className="size-28">
        <UtensilsCrossed
          aria-hidden="true"
          className="size-22"
          strokeWidth={1.5}
        />
      </EmptyMedia>
      <EmptyTitle>No dishes found</EmptyTitle>
      <EmptyDescription>
        Try a different search term or create a new dish.
      </EmptyDescription>
    </EmptyHeader>
  </Empty>
);

export const DishesTable: FC<Props> = async ({
  query,
  currentPage,
  category,
  featured,
  perPage,
}) => {
  const isReorderMode =
    Boolean(category) && query.trim() === '' && featured === '';

  if (isReorderMode) {
    const { dishes = [] } = await fetchCategoryDishesAction(category);

    if (!dishes || dishes.length === 0) {
      return <NoDishes />;
    }

    return (
      <DishesTableContent
        key={`category-${category}-${dishesKey(dishes)}`}
        dishes={dishes}
        pagination={null}
        total={dishes.length}
        pageSize="all"
        hasCategory
        reorderCategoryId={category}
      />
    );
  }

  const pageNumber = Number(currentPage);
  const pageSize = resolveDishesPerPage(perPage, Boolean(category));
  const options: {
    page?: number;
    take?: number | 'all';
    searchTerm: string;
    categoryId?: string;
    featured?: boolean;
  } = {
    searchTerm: query,
    take: pageSize,
  };

  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    options.page = pageNumber;
  }

  if (category) {
    options.categoryId = category;
  }

  if (featured === 'true' || featured === 'false') {
    options.featured = featured === 'true';
  }

  const { dishes = [], pagination, total = 0 } =
    await fetchDishesAction(options);

  if (!dishes || dishes.length === 0) {
    return <NoDishes />;
  }

  return (
    <DishesTableContent
      key={`all-${query}-${currentPage}-${category}-${featured}-${dishesKey(
        dishes,
      )}`}
      dishes={dishes}
      pagination={pagination}
      total={total ?? 0}
      pageSize={pageSize}
      hasCategory={Boolean(category)}
      reorderCategoryId={null}
    />
  );
};
