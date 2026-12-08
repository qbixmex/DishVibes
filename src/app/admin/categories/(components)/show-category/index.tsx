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

type Props = Readonly<{ categoryId: string }>;

export const ShowCategory: FC<Props> = ({ categoryId }) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.CATEGORIES_SHOW(categoryId)}
            aria-label="View category details"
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
