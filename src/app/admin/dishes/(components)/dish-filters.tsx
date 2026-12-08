'use client';

import type { FC } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import type { DishCategoryOption } from '../(services)';
import styles from './dish-filters.module.css';

type Props = Readonly<{
  categoryOptions: DishCategoryOption[];
}>;

export const DishFilters: FC<Props> = ({ categoryOptions }) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const category = searchParams.get('category') ?? '';
  const featured = searchParams.get('featured') ?? '';

  const updateFilter = (key: 'category' | 'featured', value: string) => {
    const params = new URLSearchParams(searchParams);

    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className={styles.filters}>
      <NativeSelect
        aria-label="Filter by category"
        value={category}
        onChange={(event) => updateFilter('category', event.target.value)}
      >
        <NativeSelectOption value="">All categories</NativeSelectOption>
        {categoryOptions.map((option) => (
          <NativeSelectOption key={option.id} value={option.id}>
            {option.name}
          </NativeSelectOption>
        ))}
      </NativeSelect>

      <NativeSelect
        aria-label="Filter by featured"
        value={featured}
        onChange={(event) => updateFilter('featured', event.target.value)}
      >
        <NativeSelectOption value="">All dishes</NativeSelectOption>
        <NativeSelectOption value="true">Featured</NativeSelectOption>
        <NativeSelectOption value="false">Not featured</NativeSelectOption>
      </NativeSelect>
    </div>
  );
};
