import { act, renderHook } from '@testing-library/react';
import type { DragEndEvent } from '@dnd-kit/core';

const mocks = vi.hoisted(() => ({
  reorderDishesAction: vi.fn(),
  refresh: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}));

vi.mock('@/app/admin/dishes/(actions)', () => ({
  reorderDishesAction: mocks.reorderDishesAction,
}));

import { useReorderDishes } from '@/app/admin/dishes/(components)/use-reorder-dishes';
import { dishesWithCategoryMock } from '../mocks/dishes.mock';

const categoryId = 'cat_test_0001';

const dragEvent = (activeId: string, overId: string) =>
  ({
    active: { id: activeId },
    over: { id: overId },
  }) as DragEndEvent;

describe('Tests on useReorderDishes hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.reorderDishesAction.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Dishes reordered successfully',
    });
  });

  test('Should start with the dishes in their server order', () => {
    const { result } = renderHook(() =>
      useReorderDishes(dishesWithCategoryMock, categoryId),
    );

    expect(result.current.items.map((dish) => dish.id)).toEqual([
      'dish_test_0001',
      'dish_test_0002',
    ]);
    expect(result.current.isSaving).toBe(false);
  });

  test('Should optimistically reorder and persist the new ids', async () => {
    const { result } = renderHook(() =>
      useReorderDishes(dishesWithCategoryMock, categoryId),
    );

    await act(async () => {
      await result.current.handleDragEnd(
        dragEvent('dish_test_0002', 'dish_test_0001'),
      );
    });

    expect(result.current.items.map((dish) => dish.id)).toEqual([
      'dish_test_0002',
      'dish_test_0001',
    ]);
    expect(mocks.reorderDishesAction).toHaveBeenCalledWith(categoryId, [
      'dish_test_0002',
      'dish_test_0001',
    ]);
    expect(mocks.toastSuccess).toHaveBeenCalledWith(
      'Dishes reordered successfully',
    );
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  test('Should revert the order when the action fails', async () => {
    mocks.reorderDishesAction.mockResolvedValue({
      ok: false,
      statusCode: 400,
      message: 'The dish list is out of date. Refresh and try again.',
    });

    const { result } = renderHook(() =>
      useReorderDishes(dishesWithCategoryMock, categoryId),
    );

    await act(async () => {
      await result.current.handleDragEnd(
        dragEvent('dish_test_0002', 'dish_test_0001'),
      );
    });

    expect(result.current.items.map((dish) => dish.id)).toEqual([
      'dish_test_0001',
      'dish_test_0002',
    ]);
    expect(mocks.toastError).toHaveBeenCalledWith(
      'The dish list is out of date. Refresh and try again.',
    );
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  test('Should revert the order when the action throws', async () => {
    mocks.reorderDishesAction.mockRejectedValue(new Error('network down'));

    const { result } = renderHook(() =>
      useReorderDishes(dishesWithCategoryMock, categoryId),
    );

    await act(async () => {
      await result.current.handleDragEnd(
        dragEvent('dish_test_0002', 'dish_test_0001'),
      );
    });

    expect(result.current.items.map((dish) => dish.id)).toEqual([
      'dish_test_0001',
      'dish_test_0002',
    ]);
    expect(mocks.toastError).toHaveBeenCalledWith(
      'The dishes could not be reordered',
    );
  });

  test('Should ignore a drop in the same position', async () => {
    const { result } = renderHook(() =>
      useReorderDishes(dishesWithCategoryMock, categoryId),
    );

    await act(async () => {
      await result.current.handleDragEnd(
        dragEvent('dish_test_0001', 'dish_test_0001'),
      );
    });

    expect(mocks.reorderDishesAction).not.toHaveBeenCalled();
  });

  test('Should ignore drags without a category', async () => {
    const { result } = renderHook(() =>
      useReorderDishes(dishesWithCategoryMock, ''),
    );

    await act(async () => {
      await result.current.handleDragEnd(
        dragEvent('dish_test_0002', 'dish_test_0001'),
      );
    });

    expect(mocks.reorderDishesAction).not.toHaveBeenCalled();
  });
});
