import type { FC } from 'react';
import Link from 'next/link';
import { UserPlus } from 'lucide-react';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export const CreateUser: FC = () => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.USERS_CREATE}
            aria-label="Create user"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <UserPlus aria-hidden="true" />
          </Link>
        }
      />
      <TooltipContent side="left">create user</TooltipContent>
    </Tooltip>
  );
};


