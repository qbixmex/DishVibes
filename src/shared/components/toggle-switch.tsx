'use client';

import { useOptimistic, useTransition, type FC } from 'react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';

type Props = Readonly<{
  resource: {
    id: string;
    state: boolean;
  };
  updateResourceStateAction: (
    id: string,
    state: boolean,
  ) => Promise<{
    ok: boolean;
    message: string;
  }>;
  label: string;
  errorMessage: string;
}>;

export const ToggleSwitch: FC<Props> = ({
  resource,
  updateResourceStateAction,
  label,
  errorMessage,
}) => {
  const [optimisticState, setOptimisticState] = useOptimistic(
    resource.state,
    (_currentState, newState: boolean) => newState,
  );
  const [isPending, startTransition] = useTransition();

  const handleCheckedChange = (newState: boolean) => {
    if (isPending) return;

    startTransition(async () => {
      setOptimisticState(newState);

      try {
        const response = await updateResourceStateAction(resource.id, newState);

        if (response.ok) {
          toast.success(response.message);
        } else {
          toast.error(response.message);
        }
      } catch {
        toast.error(errorMessage);
      }
    });
  };

  return (
    <Switch
      checked={optimisticState}
      onCheckedChange={handleCheckedChange}
      disabled={isPending}
      aria-label={label}
    />
  );
};
