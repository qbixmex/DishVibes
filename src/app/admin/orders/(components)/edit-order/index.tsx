import type { FC } from 'react';
import Link from 'next/link';
import { Pencil } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';

type Props = Readonly<{ orderId: string }>;

export const EditOrder: FC<Props> = ({ orderId }) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.ORDERS_EDIT(orderId)}
            aria-label="Edit order"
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
