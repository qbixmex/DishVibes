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

type Props = Readonly<{ dishId: string }>;

export const EditDish: FC<Props> = ({ dishId }) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.DISHES_EDIT(dishId)}
            aria-label="Edit dish"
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
