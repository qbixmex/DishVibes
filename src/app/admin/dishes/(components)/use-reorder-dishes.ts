'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { toast } from 'sonner';
import type { DishWithCategory } from '../(services)';
import { reorderDishesAction } from '../(actions)';

export const useReorderDishes = (
  dishes: DishWithCategory[],
  categoryId: string,
) => {
  const router = useRouter();
  const [items, setItems] = useState(dishes);
  const [isSaving, setIsSaving] = useState(false);

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!categoryId || isSaving || !over || active.id === over.id) return;

    const oldIndex = items.findIndex((dish) => dish.id === active.id);
    const newIndex = items.findIndex((dish) => dish.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    const previousItems = items;
    const nextItems = arrayMove(items, oldIndex, newIndex);

    setItems(nextItems);
    setIsSaving(true);

    try {
      const result = await reorderDishesAction(
        categoryId,
        nextItems.map((dish) => dish.id),
      );

      if (!result.ok) {
        toast.error(result.message);
        setItems(previousItems);
        return;
      }

      toast.success(result.message);
      router.refresh();
    } catch {
      toast.error('The dishes could not be reordered');
      setItems(previousItems);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    items,
    isSaving,
    handleDragEnd,
  };
};
