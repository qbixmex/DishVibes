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

type Props = Readonly<{ categoryId: string }>;

export const EditCategory: FC<Props> = ({ categoryId }) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.CATEGORIES_EDIT(categoryId)}
            aria-label="Edit category"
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
