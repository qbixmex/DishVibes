import type { FC } from 'react';
import Link from 'next/link';
import { Eye } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';

type Props = Readonly<{ orderId: string }>;

export const ShowOrder: FC<Props> = ({ orderId }) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.ORDERS_SHOW(orderId)}
            aria-label="View order details"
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
