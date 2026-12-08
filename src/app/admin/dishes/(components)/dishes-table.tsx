import type { FC } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { fetchCategoryDishesAction, fetchDishesAction } from '../(actions)';
import { DishesTableContent } from './dishes-table-content';
import styles from './dishes-table.module.css';

type Props = Readonly<{
  query: string;
  currentPage: string;
  category: string;
  featured: string;
}>;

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
        key={`category-${category}-${dishes.map((dish) => dish.id).join('|')}`}
        dishes={dishes}
        pagination={null}
        reorderCategoryId={category}
      />
    );
  }

  const pageNumber = Number(currentPage);
  const options: {
    page?: number;
    searchTerm: string;
    categoryId?: string;
    featured?: boolean;
  } = { searchTerm: query };

  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    options.page = pageNumber;
  }

  if (category) {
    options.categoryId = category;
  }

  if (featured === 'true' || featured === 'false') {
    options.featured = featured === 'true';
  }

  const { dishes = [], pagination } = await fetchDishesAction(options);

  if (!dishes || dishes.length === 0) {
    return <NoDishes />;
  }

  return (
    <DishesTableContent
      key={`all-${query}-${currentPage}-${category}-${featured}-${dishes
        .map((dish) => dish.id)
        .join('|')}`}
      dishes={dishes}
      pagination={pagination}
      reorderCategoryId={null}
    />
  );
};
