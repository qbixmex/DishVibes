const { mockFetchOrdersAction } = vi.hoisted(() => ({
  mockFetchOrdersAction: vi.fn(),
}));

vi.mock('@/app/admin/orders/(actions)', () => ({
  fetchOrdersAction: mockFetchOrdersAction,
  deleteOrderAction: vi.fn(),
  updateOrderStatusAction: vi.fn(),
}));

vi.mock('@/app/admin/orders/(components)/show-order', () => ({
  ShowOrder: () => <span data-testid="show-order" />,
}));

vi.mock('@/app/admin/orders/(components)/edit-order', () => ({
  EditOrder: () => <span data-testid="edit-order" />,
}));

vi.mock('@/app/admin/orders/(components)/delete-order', () => ({
  DeleteOrder: () => <span data-testid="delete-order" />,
}));

vi.mock('@/app/admin/orders/(components)/order-status-control', () => ({
  OrderStatusControl: () => <span data-testid="order-status-control" />,
}));

vi.mock('@/app/admin/orders/(components)/orders-per-page', () => ({
  OrdersPerPage: () => <span data-testid="orders-per-page" />,
}));

vi.mock('@/shared/components/pagination', () => ({
  Pagination: () => <span data-testid="pagination" />,
}));

vi.mock('@/app/admin/orders/(components)/orders-table.module.css', () => ({
  default: {
    newOrder: 'new-order',
  },
}));

import { OrdersTable } from '@/app/admin/orders/(components)/orders-table';
import { render, screen } from '@testing-library/react';
import { ordersMock } from '../mocks/orders.mock';

const defaultResponse = {
  ok: true,
  message: 'Orders fetched successfully',
  orders: ordersMock,
  pagination: {
    currentPage: 1,
    totalPages: 1,
  },
  total: ordersMock.length,
  renderedAt: Date.now(),
};

const renderComponent = async (
  query = '',
  currentPage = '1',
  status = '',
  perPage = '',
) => {
  const ServerComponent = await OrdersTable({
    query,
    currentPage,
    status,
    perPage,
  });

  return render(ServerComponent);
};

describe('Tests on OrdersTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchOrdersAction.mockResolvedValue(defaultResponse);
  });

  test('Should render the orders table with its data', async () => {
    await renderComponent();

    expect(
      screen.getByRole('table', { name: /orders/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('DV-ABC123')).toBeInTheDocument();
    expect(screen.getByText('DV-DEF456')).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('John Smith')).toBeInTheDocument();
    expect(screen.getByText('$21.65')).toBeInTheDocument();
    expect(screen.getByText('$29.23')).toBeInTheDocument();
  });

  test('Should render the row actions and hide edit for read-only orders', async () => {
    await renderComponent();

    expect(screen.getAllByTestId('show-order')).toHaveLength(2);
    expect(screen.getAllByTestId('edit-order')).toHaveLength(1);
    expect(screen.getAllByTestId('delete-order')).toHaveLength(2);
    expect(screen.getAllByTestId('order-status-control')).toHaveLength(2);
  });

  test('Should render the footer summary and the per-page selector', async () => {
    await renderComponent();

    expect(screen.getByText('Showing 1–2 of 2 orders')).toBeInTheDocument();
    expect(screen.getByTestId('orders-per-page')).toBeInTheDocument();
  });

  test('Should render the pagination when there are multiple pages', async () => {
    mockFetchOrdersAction.mockResolvedValue({
      ...defaultResponse,
      pagination: { currentPage: 1, totalPages: 2 },
      total: 12,
    });

    await renderComponent();

    expect(screen.getByTestId('pagination')).toBeInTheDocument();
    expect(screen.getByText('Showing 1–10 of 12 orders')).toBeInTheDocument();
  });

  test('Should forward the search, status and default page size', async () => {
    await renderComponent('jane', '1', 'pending');

    expect(mockFetchOrdersAction).toHaveBeenCalledWith({
      searchTerm: 'jane',
      status: 'pending',
      take: 10,
    });
  });

  test('Should forward the selected page and page size', async () => {
    await renderComponent('', '2', '', '25');

    expect(mockFetchOrdersAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 25,
      page: 2,
    });
  });

  test('Should forward the all page size', async () => {
    mockFetchOrdersAction.mockResolvedValue({
      ...defaultResponse,
      pagination: null,
      total: 24,
    });

    await renderComponent('', '1', '', 'all');

    expect(mockFetchOrdersAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 'all',
    });
    expect(screen.getByText('Showing 1–24 of 24 orders')).toBeInTheDocument();
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  test('Should ignore an invalid page value', async () => {
    await renderComponent('', 'not-a-number');

    expect(mockFetchOrdersAction).toHaveBeenCalledWith({
      searchTerm: '',
      take: 10,
    });
  });

  test('Should highlight a recently created order', async () => {
    const now = Date.now();
    const recent = { ...ordersMock[0], createdAt: new Date(now - 1_000) };
    const old = { ...ordersMock[1], createdAt: new Date(now - 60_000) };

    mockFetchOrdersAction.mockResolvedValue({
      ...defaultResponse,
      orders: [recent, old],
      total: 2,
      renderedAt: now,
    });

    await renderComponent();

    expect(screen.getByText('DV-ABC123').closest('tr')).toHaveClass(
      'new-order',
    );
    expect(screen.getByText('DV-DEF456').closest('tr')).not.toHaveClass(
      'new-order',
    );
  });

  test('Should render an empty state when there are no orders', async () => {
    mockFetchOrdersAction.mockResolvedValue({
      ...defaultResponse,
      orders: [],
      total: 0,
    });

    await renderComponent();

    expect(screen.getByText('No orders found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  test('Should render an empty state when the request fails', async () => {
    mockFetchOrdersAction.mockResolvedValue({
      ok: false,
      message: 'Orders could not be fetched',
      orders: null,
      pagination: null,
      total: null,
      renderedAt: Date.now(),
    });

    await renderComponent();

    expect(screen.getByText('No orders found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
