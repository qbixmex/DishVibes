'use client';

import type { FC } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import {
  DEFAULT_ORDERS_PER_PAGE,
  ORDERS_PER_PAGE_OPTIONS,
  resolveOrdersPerPage,
} from '@/shared/constants/order';

export const OrdersPerPage: FC = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const perPage = resolveOrdersPerPage(searchParams.get('perPage'));

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams);

    if (value === String(DEFAULT_ORDERS_PER_PAGE)) {
      params.delete('perPage');
    } else {
      params.set('perPage', value);
    }

    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <NativeSelect
      aria-label="Orders per page"
      value={String(perPage)}
      onChange={(event) => handleChange(event.target.value)}
    >
      {ORDERS_PER_PAGE_OPTIONS.map((option) => (
        <NativeSelectOption key={option} value={String(option)}>
          {option === 'all' ? 'All' : `${option} per page`}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
};
