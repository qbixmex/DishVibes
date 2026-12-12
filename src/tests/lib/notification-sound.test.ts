import {
  playNewOrderSound,
  unlockNotificationSound,
} from '@/lib/notification-sound';

describe('Notification sound', () => {
  test('Should not throw when Web Audio is unavailable', () => {
    expect(() => playNewOrderSound()).not.toThrow();
    expect(() => unlockNotificationSound()).not.toThrow();
  });
});
