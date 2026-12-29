'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { authClient } from '@/lib/auth-client';

export const SignOut = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSignOut = () => {
    startTransition(async () => {
      await authClient.signOut();
      router.push('/auth/login');
      router.refresh();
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
            aria-label="Cerrar sesión"
            disabled={isPending}
            onClick={handleSignOut}
          >
            <LogOut />
          </Button>
        }
      />
      <TooltipContent side="left">
        <span>Cerrar sesión</span>
      </TooltipContent>
    </Tooltip>
  );
};
