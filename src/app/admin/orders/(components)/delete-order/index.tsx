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
import { deleteOrderAction } from '../../(actions)';

type Props = Readonly<{
  orderId: string;
  orderNumber: string;
  redirectTo?: string;
}>;

export const DeleteOrder: FC<Props> = ({
  orderId,
  orderNumber,
  redirectTo,
}) => {
  const router = useRouter();

  const handleDelete = async () => {
    const response = await deleteOrderAction(orderId);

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
                  aria-label="Delete order"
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
            Are you sure you want to delete order {orderNumber}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. The order and its lines will be
            permanently removed from the database.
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
