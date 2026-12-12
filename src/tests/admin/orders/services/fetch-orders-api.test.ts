const { mockFindOrders } = vi.hoisted(() => ({
  mockFindOrders: vi.fn(),
}));

vi.mock('@/app/admin/orders/(services)/orders.repository', () => ({
  findOrders: mockFindOrders,
  ORDERS_PER_PAGE: 10,
}));

import { fetchOrdersApi } from '@/app/admin/orders/(services)/fetch-orders.api';
import { ordersMock } from '../mocks/orders.mock';

const pageResult = {
  orders: ordersMock,
  currentPage: 1,
  totalPages: 2,
  total: 2,
};

describe('Tests on fetchOrdersApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindOrders.mockResolvedValue(pageResult);
  });

  test('Should return the orders and pagination on success', async () => {
    const result = await fetchOrdersApi({ page: 1 });

    expect(mockFindOrders).toHaveBeenCalledWith({
      searchTerm: undefined,
      status: undefined,
      page: 1,
      take: 10,
    });
    expect(result.ok).toBe(true);
    expect(result.message).toBe('Orders fetched successfully');
    expect(result.orders).toEqual(ordersMock);
    expect(result.pagination).toEqual({ currentPage: 1, totalPages: 2 });
    expect(result.total).toBe(2);
  });

  test('Should forward the search term and the status filter', async () => {
    await fetchOrdersApi({
      searchTerm: 'jane',
      status: 'pending',
      page: 2,
      take: 25,
    });

    expect(mockFindOrders).toHaveBeenCalledWith({
      searchTerm: 'jane',
      status: 'pending',
      page: 2,
      take: 25,
    });
  });

  test('Should forward the all take value and omit pagination', async () => {
    const result = await fetchOrdersApi({ take: 'all' });

    expect(mockFindOrders).toHaveBeenCalledWith({
      searchTerm: undefined,
      status: undefined,
      page: undefined,
      take: 'all',
    });
    expect(result.ok).toBe(true);
    expect(result.pagination).toBeNull();
  });

  test('Should reject non positive page values', async () => {
    const result = await fetchOrdersApi({ page: 0 });

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Page and take must be positive integers');
    expect(result.orders).toBeNull();
    expect(result.pagination).toBeNull();
    expect(mockFindOrders).not.toHaveBeenCalled();
  });

  test('Should reject decimal and negative take values', async () => {
    for (const options of [{ page: 1.5 }, { take: -1 }, { take: 3.7 }]) {
      const result = await fetchOrdersApi(options);

      expect(result.ok).toBe(false);
      expect(result.message).toBe(
        'Page and take must be positive integers',
      );
    }

    expect(mockFindOrders).not.toHaveBeenCalled();
  });

  test('Should reject an unknown status filter', async () => {
    const result = await fetchOrdersApi({ status: 'shipped' });

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Choose a valid order status');
    expect(mockFindOrders).not.toHaveBeenCalled();
  });

  test('Should return a generic error when the repository fails', async () => {
    mockFindOrders.mockRejectedValue(new Error('connection lost'));

    const result = await fetchOrdersApi();

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Orders could not be fetched');
    expect(result.orders).toBeNull();
    expect(result.pagination).toBeNull();
    expect(result.total).toBeNull();
  });
});
