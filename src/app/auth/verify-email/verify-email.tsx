'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { authClient } from '@/lib/auth-client';

import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

type Props = Readonly<{
  token?: string;
}>;

type Status = 'verifying' | 'success' | 'error';

export function VerifyEmail({ token }: Props) {
  const [status, setStatus] = useState<Status>(token ? 'verifying' : 'error');
  const startedRef = useRef(false);

  useEffect(() => {
    if (!token || startedRef.current) return;

    startedRef.current = true;

    const verify = async () => {
      try {
        const { error } = await authClient.verifyEmail({
          query: { token, callbackURL: '/auth/login' },
        });

        setStatus(error ? 'error' : 'success');
      } catch {
        setStatus('error');
      }
    };

    void verify();
  }, [token]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Email verification</CardTitle>
        <CardDescription>
          {status === 'verifying' && 'Verifying your email address...'}
          {status === 'success' && 'Your email address has been verified.'}
          {status === 'error' && 'We could not verify your email address.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {status === 'verifying' && (
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Verifying...
          </span>
        )}
        {status === 'success' && (
          <>
            <span className="inline-flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Your account is ready to use.
            </span>
            <Link
              href="/auth/login"
              className={buttonVariants({ variant: 'default' })}
            >
              Go to login
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <span className="inline-flex items-center gap-2 text-sm text-destructive">
              <XCircle className="size-4" aria-hidden="true" />
              The verification link is invalid or has expired.
            </span>
            <Link
              href="/auth/login"
              className={buttonVariants({ variant: 'outline' })}
            >
              Back to login
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}
