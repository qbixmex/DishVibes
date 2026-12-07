'use client';

import { startTransition, useOptimistic, type FC } from 'react';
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
}>;

export const ActiveSwitch: FC<Props> = ({
  resource,
  updateResourceStateAction,
}) => {
  const [optimisticState, setOptimisticState] = useOptimistic(
    resource.state,
    (_currentState, newState: boolean) => newState,
  );

  const handleCheckedChange = async (newState: boolean) => {
    startTransition(() => setOptimisticState(newState));

    try {
      const response = await updateResourceStateAction(resource.id, newState);

      if (response.ok) {
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    } catch {
      toast.error('The user state could not be updated');
    }
  };

  return (
    <Switch
      checked={optimisticState}
      onCheckedChange={handleCheckedChange}
      aria-label="Toggle user active state"
    />
  );
};
