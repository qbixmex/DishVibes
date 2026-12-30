'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { authClient } from '@/lib/auth-client';

export const SignOut = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSignOut = () => {
    startTransition(async () => {
      try {
        const { error } = await authClient.signOut();

        if (error) {
          toast.error('Incorrect Data');
          return;
        }

        toast.success('Signed out successfully');
        router.push('/auth/login');
        router.refresh();
      } catch {
        toast.error('Incorrect Data');
      }
    });
  };

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            type="button"
            aria-label="Close session"
            disabled={isPending}
            onClick={handleSignOut}
          >
            <LogOut />
          </Button>
        }
      />
      <TooltipContent side="left">
        <span>Close session</span>
      </TooltipContent>
    </Tooltip>
  );
};
