const { mockFetchNextSortOrder } = vi.hoisted(() => ({
  mockFetchNextSortOrder: vi.fn(),
}));

vi.mock('@/app/admin/dishes/(services)', () => ({
  fetchNextSortOrder: mockFetchNextSortOrder,
}));

import { fetchNextDishSortOrderAction } from '@/app/admin/dishes/(actions)/fetch-next-sort-order.action';

describe('Tests on fetchNextDishSortOrderAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchNextSortOrder.mockResolvedValue(6);
  });

  test('Should return the next sort order for the category', async () => {
    const result = await fetchNextDishSortOrderAction('cat_test_0001');

    expect(mockFetchNextSortOrder).toHaveBeenCalledWith('cat_test_0001');
    expect(result).toBe(6);
  });

  test('Should return one without querying when the category is empty', async () => {
    const result = await fetchNextDishSortOrderAction('');

    expect(mockFetchNextSortOrder).not.toHaveBeenCalled();
    expect(result).toBe(1);
  });
});
