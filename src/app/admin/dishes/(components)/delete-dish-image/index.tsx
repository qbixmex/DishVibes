'use client';

import { useState, type FC } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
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
import {
  deleteUploadedDishImageAction,
  removeDishImageAction,
} from '../../(actions)';
import styles from './styles.module.css';

type Props = Readonly<{
  imageUrl: string;
  persistedDishId?: string;
  onDeleted?: () => void;
}>;

export const DeleteDishImage: FC<Props> = ({
  imageUrl,
  persistedDishId,
  onDeleted,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (isDeleting) return;

    setIsDeleting(true);

    try {
      const response = persistedDishId
        ? await removeDishImageAction(persistedDishId)
        : await deleteUploadedDishImageAction(imageUrl);

      if (!response.ok) {
        toast.error(response.message);
        return;
      }

      toast.success(response.message);
      onDeleted?.();
    } catch {
      toast.error('The image could not be deleted');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger
          render={
            <AlertDialogTrigger
              render={
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  aria-label="Delete image"
                  className={styles.trigger}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className={styles.spinner} aria-hidden="true" />
                  ) : (
                    <Trash2 aria-hidden="true" />
                  )}
                </Button>
              }
            />
          }
        />
        <TooltipContent side="left">delete image</TooltipContent>
      </Tooltip>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete image</AlertDialogTitle>
          <AlertDialogDescription>
            You are about to delete this image from the database and file
            storage. Are you sure?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>cancel</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
