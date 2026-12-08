import type { FC } from 'react';
import Link from 'next/link';
import { FolderPlus } from 'lucide-react';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export const CreateCategory: FC = () => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={ADMIN_ROUTES.CATEGORIES_CREATE}
            aria-label="Create category"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <FolderPlus aria-hidden="true" />
          </Link>
        }
      />
      <TooltipContent side="left">create category</TooltipContent>
    </Tooltip>
  );
};
