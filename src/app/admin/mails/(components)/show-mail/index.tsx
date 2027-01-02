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

type Props = Readonly<{ mailId: string }>;

export const ShowMail: FC<Props> = ({ mailId }) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Link
          href={ADMIN_ROUTES.MAILS_SHOW(mailId)}
          aria-label="View mail"
          className={buttonVariants({ variant: 'outline', size: 'icon' })}
        >
          <Eye aria-hidden="true" />
        </Link>
      }
    />
    <TooltipContent side="top">details</TooltipContent>
  </Tooltip>
);
