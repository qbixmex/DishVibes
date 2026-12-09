'use client';

import type { FC } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  CategoriesSelector as SharedCategoriesSelector,
} from '@/app/(public)/(components)/categories-selector';
import { findFeaturedCategory, resolveCategory } from '@/lib/categories';
import type { PublicCategory } from '@/shared/interfaces/category.interface';

type Props = Readonly<{
  categories: readonly PublicCategory[];
  searchParams: { category?: string };
}>;

export const CategoriesSelector: FC<Props> = ({ categories, searchParams }) => {
  const router = useRouter();
  const pathname = usePathname();
  const featuredCategory = findFeaturedCategory(categories);
  const currentCategory = resolveCategory(categories, searchParams.category);
  const selectedCategoryId = currentCategory?.id ?? featuredCategory?.id ?? null;

  const handleSelect = (categoryId: string) => {
    const nextCategory =
      categoryId === featuredCategory?.id || categoryId === selectedCategoryId
        ? null
        : categoryId;

    if (nextCategory === (currentCategory?.id ?? null)) return;

    const params = new URLSearchParams();

    if (nextCategory) params.set('category', nextCategory);

    const query = params.toString();

    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <SharedCategoriesSelector
      categories={categories}
      selectedCategoryId={selectedCategoryId}
      onSelect={handleSelect}
    />
  );
};
