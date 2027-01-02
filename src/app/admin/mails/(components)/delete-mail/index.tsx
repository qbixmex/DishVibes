'use client';

import type { FC } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { deleteMailAction } from '../../(actions)';

type Props = Readonly<{
  mailId: string;
  senderEmail: string;
  redirectTo?: string;
}>;

export const DeleteMail: FC<Props> = ({
  mailId,
  senderEmail,
  redirectTo,
}) => {
  const router = useRouter();

  const handleDelete = async () => {
    const response = await deleteMailAction(mailId);

    if (!response.ok) {
      toast.error(response.message);
      return;
    }

    toast.success(response.message);

    if (redirectTo) {
      router.replace(redirectTo);
      router.refresh();
      return;
    }

    router.refresh();
  };

  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger
          render={
            <AlertDialogTrigger
              render={
                <Button
                  variant="destructive"
                  size="icon"
                  aria-label="Delete mail"
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              }
            />
          }
        />
        <TooltipContent side="top">delete</TooltipContent>
      </Tooltip>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Are you sure you want to delete the mail from {senderEmail}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. The mail will be permanently removed
            from the database.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleDelete}>
            delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
