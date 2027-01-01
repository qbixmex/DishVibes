'use client';

import { type FC, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';

type Props = Readonly<{
  callbackURL?: string;
  label?: string;
}>;

export const GoogleSignInButton: FC<Props> = ({
  callbackURL = '/auth/callback',
  label = 'Continue with Google',
}) => {
  const [isPending, setIsPending] = useState(false);

  const handleClick = async () => {
    setIsPending(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL,
      });

      if (error) {
        toast.error('Could not sign in with Google');
        setIsPending(false);
      }
    } catch {
      toast.error('Could not sign in with Google');
      setIsPending(false);
    }
  };

  return (
    <Button
      variant="outline"
      type="button"
      onClick={handleClick}
      disabled={isPending}
    >
      {isPending ? (
        <span className="inline-flex items-center gap-2">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Redirecting
        </span>
      ) : (
        <span className="inline-flex items-center gap-2">
          <FcGoogle className="size-4" aria-hidden="true" />
          {label}
        </span>
      )}
    </Button>
  );
};
