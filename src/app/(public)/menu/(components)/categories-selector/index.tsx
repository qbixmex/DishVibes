'use client';

import type { FC } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  CategoriesSelector as SharedCategoriesSelector,
} from '@/app/(public)/(components)/categories-selector';
import { resolveCategory } from '@/lib/categories';
import type { PublicCategory } from '@/shared/interfaces/category.interface';
import styles from './styles.module.css';

type Props = Readonly<{
  categories: readonly PublicCategory[];
  searchParams: {
    category?: string;
    search?: string;
    page?: string;
    limit?: string;
  };
}>;

export const MenuCategoriesSelector: FC<Props> = ({
  categories,
  searchParams,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const currentCategory = resolveCategory(categories, searchParams.category)?.id ?? null;

  const handleSelect = (categoryId: string) => {
    const nextCategory = categoryId === currentCategory ? null : categoryId;
    const params = new URLSearchParams();

    if (nextCategory) {
      const category = resolveCategory(categories, nextCategory);

      params.set('category', category?.slug ?? nextCategory);
    }
    if (searchParams.limit) params.set('limit', searchParams.limit);

    const query = params.toString();

    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <div className={styles.selector}>
      <SharedCategoriesSelector
        categories={categories}
        selectedCategoryId={currentCategory}
        onSelect={handleSelect}
      />
    </div>
  );
};
