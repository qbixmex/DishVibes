import type { FC } from 'react';
import Link from 'next/link';
import { UtensilsCrossed } from 'lucide-react';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export const CreateDish: FC = () => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.DISHES_CREATE}
            aria-label="Create dish"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <UtensilsCrossed aria-hidden="true" />
          </Link>
        }
      />
      <TooltipContent side="left">create dish</TooltipContent>
    </Tooltip>
  );
};
