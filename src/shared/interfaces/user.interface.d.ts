import type { USER_ROLES_TYPE } from '../enums';

export interface User {
  id: string;
  name: string | null;
  username: string | null;
  email: string;
  emailVerified: boolean;
  imageUrl: string | null;
  roles: USER_ROLES_TYPE[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
