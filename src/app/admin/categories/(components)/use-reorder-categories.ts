'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { toast } from 'sonner';
import type { Category } from '../(services)';
import { reorderCategoriesAction } from '../(actions)';

export const useReorderCategories = (
  categories: Category[],
  offset: number,
) => {
  const router = useRouter();
  const [items, setItems] = useState(categories);
  const [isSaving, setIsSaving] = useState(false);

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    if (isSaving || !over || active.id === over.id) return;

    const oldIndex = items.findIndex((category) => category.id === active.id);
    const newIndex = items.findIndex((category) => category.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    const previousItems = items;
    const nextItems = arrayMove(items, oldIndex, newIndex);

    setItems(nextItems);
    setIsSaving(true);

    try {
      const result = await reorderCategoriesAction(
        nextItems.map((category) => category.id),
        offset,
      );

      if (!result.ok) {
        toast.error(result.message);
        setItems(previousItems);
        return;
      }

      toast.success(result.message);
      router.refresh();
    } catch {
      toast.error('The categories could not be reordered');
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
