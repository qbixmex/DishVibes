import type { FC } from 'react';
import { Suspense } from 'react';
import { CategoriesSelector } from './categories-selector';
import { isFeaturedCategory, resolveCategory } from '@/lib/categories';
import type { PublicCategory } from '@/shared/interfaces/category.interface';
import { DishesSkeleton } from './dishes-grid/dishes-skeleton';
import { DishesGrid } from './dishes-grid';
import styles from './styles.module.css';

type Props = Readonly<{
  categories: readonly PublicCategory[];
  searchParams: Promise<{ category?: string }>;
}>;

export const DishesSection: FC<Props> = async ({
  categories,
  searchParams,
}) => {
  const { category } = await searchParams;
  const resolvedCategory = resolveCategory(categories, category);
  const categoryId =
    resolvedCategory && !isFeaturedCategory(resolvedCategory)
      ? resolvedCategory.id
      : null;

  return (
    <section className={styles.dishesSelector}>
      <CategoriesSelector
        categories={categories}
        searchParams={{ category }}
      />

      <Suspense
        key={categoryId ?? 'featured'}
        fallback={<DishesSkeleton />}
      >
        <DishesGrid categoryId={categoryId} />
      </Suspense>
    </section>
  );
};
