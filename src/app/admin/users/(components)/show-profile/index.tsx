import type { FC } from 'react';
import Link from 'next/link';
import { User } from 'lucide-react';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type Props = Readonly<{ userId: string }>;

export const ShowProfile: FC<Props> = ({ userId }) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.USERS_SHOW(userId)}
            aria-label="View user profile"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <User aria-hidden="true" />
          </Link>
        }
      />
      <TooltipContent side="top">profile</TooltipContent>
    </Tooltip>
  );
};
