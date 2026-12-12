vi.mock('server-only', () => ({}));

const { mockTrigger, mockPusher } = vi.hoisted(() => {
  const trigger = vi.fn();

  return {
    mockTrigger: trigger,
    mockPusher: vi.fn(function MockPusher() {
      return { trigger };
    }),
  };
});

vi.mock('pusher', () => ({
  __esModule: true,
  default: mockPusher,
}));

import { notifyNewOrder } from '@/lib/notify-new-order';

const order = {
  id: 'order_test_0001',
  orderNumber: 'DV-ABC123',
};

const pusherEnv = {
  PUSHER_APP_ID: 'app-id',
  PUSHER_KEY: 'app-key',
  PUSHER_SECRET: 'app-secret',
  PUSHER_CLUSTER: 'mt1',
} as const;

describe('Tests on notifyNewOrder()', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(process.env, pusherEnv);
    mockTrigger.mockResolvedValue({ status: 200 });
  });

  afterEach(() => {
    for (const key of Object.keys(pusherEnv)) {
      delete process.env[key];
    }
  });

  test('Should trigger order:new on the orders channel', async () => {
    await notifyNewOrder(order);

    expect(mockPusher).toHaveBeenCalledWith({
      appId: 'app-id',
      key: 'app-key',
      secret: 'app-secret',
      cluster: 'mt1',
      useTLS: true,
    });
    expect(mockTrigger).toHaveBeenCalledWith('orders', 'order:new', order);
  });

  test('Should do nothing when Pusher is not configured', async () => {
    delete process.env.PUSHER_SECRET;

    await notifyNewOrder(order);

    expect(mockPusher).not.toHaveBeenCalled();
    expect(mockTrigger).not.toHaveBeenCalled();
  });

  test('Should swallow notification errors', async () => {
    mockTrigger.mockRejectedValue(new Error('pusher is down'));

    await expect(notifyNewOrder(order)).resolves.toBeUndefined();
  });
});
