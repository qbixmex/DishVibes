import { USER_ROLES } from '@/shared/enums';
import type { User } from '@/shared/interfaces/user.interface';

export const usersMock: User[] = [
  {
    id: 'usr_test_0001',
    name: 'Test User',
    username: 'test.user',
    email: 'test.user@example.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: [USER_ROLES.ADMIN, USER_ROLES.USER],
    isActive: true,
    createdAt: new Date('2025-01-01T10:00:00.000Z'),
    updatedAt: new Date('2025-02-01T10:00:00.000Z'),
  },
  {
    id: 'usr_test_0002',
    name: 'Jane Doe',
    username: 'jane.doe',
    email: 'jane.doe@example.com',
    emailVerified: false,
    imageUrl: null,
    roles: [USER_ROLES.USER],
    isActive: false,
    createdAt: new Date('2025-03-01T10:00:00.000Z'),
    updatedAt: new Date('2025-04-01T10:00:00.000Z'),
  },
];
