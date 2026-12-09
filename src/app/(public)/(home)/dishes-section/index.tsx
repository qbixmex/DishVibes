'use client';

import type { FC } from 'react';
import { Suspense, use } from 'react';
import dynamic from 'next/dynamic';
import { CategoriesSelector } from './categories-selector';
import {
  findFeaturedCategory,
  isFeaturedCategory,
  resolveCategory,
} from '@/lib/categories';
import type { PublicCategory } from '@/shared/interfaces/category.interface';
import { DishesSkeleton } from './dishes-grid/dishes-skeleton';
import styles from './styles.module.css';

type Props = Readonly<{
  categories: readonly PublicCategory[];
  searchParams: Promise<{ category?: string }>;
}>;

const DishesGrid = dynamic(
  () => import('./dishes-grid').then((mod) => mod.DishesGrid),
  { ssr: false, loading: () => <DishesSkeleton /> },
);

const DishesSectionContent: FC<Props> = ({ categories, searchParams }) => {
  const { category } = use(searchParams);
  const resolvedCategory = resolveCategory(categories, category);
  const featuredCategory = findFeaturedCategory(categories);
  const selectedCategoryId = resolvedCategory?.id ?? featuredCategory?.id ?? null;
  const categoryId =
    resolvedCategory && !isFeaturedCategory(resolvedCategory)
      ? resolvedCategory.id
      : null;

  return (
    <>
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
    </>
  );
};

export const DishesSection: FC<Props> = ({ categories, searchParams }) => {
  return (
    <section className={styles.dishesSelector}>
      <Suspense fallback={<DishesSkeleton />}>
        <DishesSectionContent
          categories={categories}
          searchParams={searchParams}
        />
      </Suspense>
    </section>
  );
};
