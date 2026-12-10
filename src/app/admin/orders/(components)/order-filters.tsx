'use client';

import type { FC } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
} from '@/shared/constants/order';
import styles from './order-filters.module.css';

export const OrderFilters: FC = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const status = searchParams.get('status') ?? '';

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams);

    if (value) {
      params.set('status', value);
    } else {
      params.delete('status');
    }

    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className={styles.filters}>
      <NativeSelect
        aria-label="Filter by status"
        value={status}
        onChange={(event) => handleChange(event.target.value)}
      >
        <NativeSelectOption value="">All statuses</NativeSelectOption>
        {ORDER_STATUSES.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {ORDER_STATUS_LABELS[option]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
};
