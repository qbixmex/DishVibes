import type { FC } from 'react';
import Link from 'next/link';
import { Pencil } from 'lucide-react';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type Props = Readonly<{ userId: string }>;

export const EditUser: FC<Props> = ({ userId }) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.USERS_EDIT(userId)}
            aria-label="Edit user"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <Pencil aria-hidden="true" />
          </Link>
        }
      />
      <TooltipContent side="top">edit</TooltipContent>
    </Tooltip>
  );
};
