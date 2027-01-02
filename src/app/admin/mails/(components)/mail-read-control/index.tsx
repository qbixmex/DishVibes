'use client';

import { useEffect, useRef, useState, type FC } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, MailOpen } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { updateMailReadStateAction } from '../../(actions)';
import styles from './mail-read-control.module.css';

type Props = Readonly<{
  mailId: string;
  initialIsRead: boolean;
  autoMarkAsRead?: boolean;
}>;

export const MailReadControl: FC<Props> = ({
  mailId,
  initialIsRead,
  autoMarkAsRead = false,
}) => {
  const router = useRouter();
  const [isRead, setIsRead] = useState(initialIsRead);
  const [isSaving, setIsSaving] = useState(false);
  const autoMarkedRef = useRef(false);

  useEffect(() => {
    if (!autoMarkAsRead || initialIsRead || autoMarkedRef.current) return;

    autoMarkedRef.current = true;
    let cancelled = false;

    const markAsRead = async () => {
      try {
        const response = await updateMailReadStateAction(mailId, true);

        if (!cancelled && response.ok) {
          setIsRead(true);
          router.refresh();
        }
      } catch {
        // Auto-marking failures are non-blocking; the admin can retry manually.
      }
    };

    void markAsRead();

    return () => {
      cancelled = true;
    };
  }, [autoMarkAsRead, initialIsRead, mailId, router]);

  const handleToggle = async () => {
    const nextIsRead = !isRead;

    setIsSaving(true);

    try {
      const response = await updateMailReadStateAction(mailId, nextIsRead);

      if (!response.ok) {
        toast.error(response.message);
        return;
      }

      setIsRead(nextIsRead);
      toast.success(response.message);
      router.refresh();
    } catch {
      toast.error('The mail read state could not be updated');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleLabel = isRead ? 'Mark as unread' : 'Mark as read';

  return (
    <div className={styles.root}>
      <span
        className={isRead ? styles.readStatus : styles.unreadStatus}
        aria-label={isRead ? 'Read mail' : 'Unread mail'}
      >
        {isRead ? <MailOpen aria-hidden="true" /> : <Mail aria-hidden="true" />}
        <span>{isRead ? 'Read' : 'Unread'}</span>
      </span>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={toggleLabel}
              disabled={isSaving}
              onClick={handleToggle}
            >
              {isRead ? (
                <Mail aria-hidden="true" />
              ) : (
                <MailOpen aria-hidden="true" />
              )}
            </Button>
          }
        />
        <TooltipContent side="left">
          {isRead ? 'mark as unread' : 'mark as read'}
        </TooltipContent>
      </Tooltip>
    </div>
  );
};
