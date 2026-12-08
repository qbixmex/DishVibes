import type { FC } from 'react';
import Link from 'next/link';
import { Eye } from 'lucide-react';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type Props = Readonly<{ dishId: string }>;

export const ShowDish: FC<Props> = ({ dishId }) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.DISHES_SHOW(dishId)}
            aria-label="View dish details"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <Eye aria-hidden="true" />
          </Link>
        }
      />
      <TooltipContent side="top">view</TooltipContent>
    </Tooltip>
  );
};
