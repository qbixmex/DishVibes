'use client';

import { useEffect, useRef, useState, type FC } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { SearchIcon, XIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import styles from './styles.module.css';

type Props = Readonly<{
  placeholder?: string;
  time?: number;
}>;

export const Search: FC<Props> = ({
  placeholder = 'Search...',
  time = 400,
}) => {
  const searchParams = useSearchParams();
  const query = searchParams.get('query') ?? '';
  const pathname = usePathname();
  const router = useRouter();
  const [inputValue, setInputValue] = useState(query);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the input in sync when the URL changes (back/forward navigation).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInputValue(query);
  }, [query]);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const navigate = (term: string) => {
    const params = new URLSearchParams(searchParams);

    if (term) {
      params.set('query', term);
      params.set('page', '1');
    } else {
      params.delete('query');
      params.delete('page');
    }

    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleChange = (value: string) => {
    setInputValue(value);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => navigate(value), time);
  };

  const handleClear = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setInputValue('');
    navigate('');
  };

  return (
    <div className={styles.wrapper}>
      <label htmlFor="admin-search" className={styles.label}>
        Search
      </label>
      <SearchIcon className={styles.icon} aria-hidden="true" />
      <Input
        id="admin-search"
        type="search"
        value={inputValue}
        placeholder={placeholder}
        className={styles.input}
        onChange={(event) => handleChange(event.target.value)}
      />
      {inputValue && (
        <button
          type="button"
          className={styles.clear}
          onClick={handleClear}
          aria-label="Clear search"
        >
          <XIcon aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
