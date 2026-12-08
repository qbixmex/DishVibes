'use client';

import type { FC } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import {
  DEFAULT_DISHES_PER_PAGE,
  getDishesPerPageOptions,
  resolveDishesPerPage,
} from '@/shared/constants/dish';

type Props = Readonly<{
  hasCategory: boolean;
}>;

export const DishesPerPage: FC<Props> = ({ hasCategory }) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const perPage = resolveDishesPerPage(
    searchParams.get('perPage'),
    hasCategory,
  );
  const options = getDishesPerPageOptions(hasCategory);

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams);

    if (value === String(DEFAULT_DISHES_PER_PAGE)) {
      params.delete('perPage');
    } else {
      params.set('perPage', value);
    }

    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <NativeSelect
      aria-label="Dishes per page"
      value={String(perPage)}
      onChange={(event) => handleChange(event.target.value)}
    >
      {options.map((option) => (
        <NativeSelectOption key={option} value={String(option)}>
          {option === 'all' ? 'All' : `${option} per page`}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
};
