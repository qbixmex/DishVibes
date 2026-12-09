import { act, renderHook } from '@testing-library/react';
import type { DragEndEvent } from '@dnd-kit/core';

const mocks = vi.hoisted(() => ({
  reorderCategoriesAction: vi.fn(),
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

vi.mock('@/app/admin/categories/(actions)', () => ({
  reorderCategoriesAction: mocks.reorderCategoriesAction,
}));

import { useReorderCategories } from '@/app/admin/categories/(components)/use-reorder-categories';
import { categoriesMock } from '../mocks/categories.mock';

const dragEvent = (activeId: string, overId: string) =>
  ({
    active: { id: activeId },
    over: { id: overId },
  }) as DragEndEvent;

describe('Tests on useReorderCategories hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.reorderCategoriesAction.mockResolvedValue({
      ok: true,
      statusCode: 200,
      message: 'Categories reordered successfully',
    });
  });

  test('Should start with the categories in their server order', () => {
    const { result } = renderHook(() =>
      useReorderCategories(categoriesMock, 0),
    );

    expect(result.current.items.map((category) => category.id)).toEqual([
      'cat_test_0001',
      'cat_test_0002',
    ]);
    expect(result.current.isSaving).toBe(false);
  });

  test('Should optimistically reorder and persist the new ids with the offset', async () => {
    const { result } = renderHook(() =>
      useReorderCategories(categoriesMock, 12),
    );

    await act(async () => {
      await result.current.handleDragEnd(
        dragEvent('cat_test_0002', 'cat_test_0001'),
      );
    });

    expect(result.current.items.map((category) => category.id)).toEqual([
      'cat_test_0002',
      'cat_test_0001',
    ]);
    expect(mocks.reorderCategoriesAction).toHaveBeenCalledWith(
      ['cat_test_0002', 'cat_test_0001'],
      12,
    );
    expect(mocks.toastSuccess).toHaveBeenCalledWith(
      'Categories reordered successfully',
    );
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  test('Should revert the order when the action fails', async () => {
    mocks.reorderCategoriesAction.mockResolvedValue({
      ok: false,
      statusCode: 400,
      message: 'The category list is out of date. Refresh and try again.',
    });

    const { result } = renderHook(() =>
      useReorderCategories(categoriesMock, 0),
    );

    await act(async () => {
      await result.current.handleDragEnd(
        dragEvent('cat_test_0002', 'cat_test_0001'),
      );
    });

    expect(result.current.items.map((category) => category.id)).toEqual([
      'cat_test_0001',
      'cat_test_0002',
    ]);
    expect(mocks.toastError).toHaveBeenCalledWith(
      'The category list is out of date. Refresh and try again.',
    );
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  test('Should revert the order when the action throws', async () => {
    mocks.reorderCategoriesAction.mockRejectedValue(new Error('network down'));

    const { result } = renderHook(() =>
      useReorderCategories(categoriesMock, 0),
    );

    await act(async () => {
      await result.current.handleDragEnd(
        dragEvent('cat_test_0002', 'cat_test_0001'),
      );
    });

    expect(result.current.items.map((category) => category.id)).toEqual([
      'cat_test_0001',
      'cat_test_0002',
    ]);
    expect(mocks.toastError).toHaveBeenCalledWith(
      'The categories could not be reordered',
    );
  });

  test('Should ignore a drop in the same position', async () => {
    const { result } = renderHook(() =>
      useReorderCategories(categoriesMock, 0),
    );

    await act(async () => {
      await result.current.handleDragEnd(
        dragEvent('cat_test_0001', 'cat_test_0001'),
      );
    });

    expect(mocks.reorderCategoriesAction).not.toHaveBeenCalled();
  });

  test('Should ignore drags without a target', async () => {
    const { result } = renderHook(() =>
      useReorderCategories(categoriesMock, 0),
    );

    await act(async () => {
      await result.current.handleDragEnd({
        active: { id: 'cat_test_0002' },
        over: null,
      } as DragEndEvent);
    });

    expect(mocks.reorderCategoriesAction).not.toHaveBeenCalled();
  });
});
