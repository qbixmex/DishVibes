'use client';

import type { FC } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import {
  DEFAULT_USERS_PER_PAGE,
  getUsersPerPageOptions,
  resolveUsersPerPage,
} from '@/shared/constants/user';

export const UsersPerPage: FC = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const perPage = resolveUsersPerPage(searchParams.get('perPage'));
  const options = getUsersPerPageOptions();

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams);

    if (value === String(DEFAULT_USERS_PER_PAGE)) {
      params.delete('perPage');
    } else {
      params.set('perPage', value);
    }

    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <NativeSelect
      aria-label="Users per page"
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
