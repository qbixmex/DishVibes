'use client';

import { useEffect, type FC } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

export const ErrorHandler: FC = () => {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

  useEffect(() => {
    if (!error) return;

    toast.error(error);

    const url = new URL(window.location.href);
    url.searchParams.delete('error');
    window.history.replaceState({}, '', url.toString());
  }, [error]);

  return null;
};
