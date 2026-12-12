const {
  mockPusher,
  mockPusherInstance,
  mockChannel,
  emitEvent,
  mockPush,
  mockRefresh,
  mockToastSuccess,
  mockPlaySound,
  mockUnlockSound,
} = vi.hoisted(() => {
  const listeners = new Map<string, (payload?: unknown) => void>();

  const channel = {
    bind: vi.fn((event: string, handler: (payload?: unknown) => void) => {
      listeners.set(event, handler);
    }),
    unbind_all: vi.fn(),
  };

  const instance = {
    subscribe: vi.fn(() => channel),
    unsubscribe: vi.fn(),
    disconnect: vi.fn(),
  };

  return {
    mockPusher: vi.fn(function MockPusher() {
      return instance;
    }),
    mockPusherInstance: instance,
    mockChannel: channel,
    emitEvent: (event: string, payload?: unknown) =>
      listeners.get(event)?.(payload),
    mockPush: vi.fn(),
    mockRefresh: vi.fn(),
    mockToastSuccess: vi.fn(),
    mockPlaySound: vi.fn(),
    mockUnlockSound: vi.fn(),
  };
});

vi.mock('pusher-js', () => ({
  __esModule: true,
  default: mockPusher,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
}));

vi.mock('sonner', () => ({
  toast: { success: mockToastSuccess },
}));

vi.mock('@/lib/notification-sound', () => ({
  playNewOrderSound: mockPlaySound,
  unlockNotificationSound: mockUnlockSound,
}));

import { OrdersNotifications } from '@/app/admin/(components)/orders-notifications';
import { act, render } from '@testing-library/react';

describe('Tests on OrdersNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_PUSHER_KEY = 'app-key';
    process.env.NEXT_PUBLIC_PUSHER_CLUSTER = 'mt1';
  });

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_PUSHER_KEY;
    delete process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
  });

  test('Should subscribe to the orders channel and react to a new order', () => {
    const { unmount } = render(<OrdersNotifications />);

    expect(mockPusher).toHaveBeenCalledWith('app-key', { cluster: 'mt1' });
    expect(mockPusherInstance.subscribe).toHaveBeenCalledWith('orders');

    act(() => emitEvent('pusher:subscription_succeeded'));
    act(() =>
      emitEvent('order:new', {
        id: 'order_test_0001',
        orderNumber: 'DV-ABC123',
      }),
    );

    expect(mockPlaySound).toHaveBeenCalledTimes(1);
    expect(mockToastSuccess).toHaveBeenCalledWith(
      'New order received',
      expect.objectContaining({
        description: 'DV-ABC123',
      }),
    );
    expect(mockRefresh).toHaveBeenCalledTimes(1);

    unmount();
    expect(mockChannel.unbind_all).toHaveBeenCalledTimes(1);
    expect(mockPusherInstance.unsubscribe).toHaveBeenCalledWith('orders');
    expect(mockPusherInstance.disconnect).toHaveBeenCalledTimes(1);
  });

  test('Should refresh only after re-subscribing', () => {
    render(<OrdersNotifications />);

    act(() => emitEvent('pusher:subscription_succeeded'));
    expect(mockRefresh).not.toHaveBeenCalled();

    act(() => emitEvent('pusher:subscription_succeeded'));
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  test('Should ignore invalid order payloads', () => {
    render(<OrdersNotifications />);

    act(() => emitEvent('pusher:subscription_succeeded'));
    act(() => emitEvent('order:new', { id: 'order_test_0001' }));

    expect(mockPlaySound).not.toHaveBeenCalled();
    expect(mockToastSuccess).not.toHaveBeenCalled();
    expect(mockRefresh).not.toHaveBeenCalled();
  });

  test('Should not connect when Pusher is not configured', () => {
    delete process.env.NEXT_PUBLIC_PUSHER_KEY;

    render(<OrdersNotifications />);

    expect(mockPusher).not.toHaveBeenCalled();
  });
});
