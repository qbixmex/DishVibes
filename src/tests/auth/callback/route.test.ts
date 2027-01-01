const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({
  auth: {
    api: {
      getSession: mocks.getSession,
    },
  },
}));

import { GET } from '@/app/auth/callback/route';

const requestTo = (path: string) =>
  new Request(`http://localhost:3000${path}`);

const sessionFor = (roles: string[], isActive = true) => ({
  user: {
    id: 'user_test_0001',
    email: 'john.doe@example.com',
    roles,
    isActive,
  },
});

const redirectLocation = (response: Response) => {
  expect(response.status).toBe(302);
  return response.headers.get('location');
};

describe('Tests on Google auth callback route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should redirect admins to the dashboard', async () => {
    mocks.getSession.mockResolvedValue(sessionFor(['admin']));

    const response = await GET(requestTo('/auth/callback'));

    expect(redirectLocation(response)).toBe('http://localhost:3000/admin/dashboard');
  });

  test('Should redirect regular users to their profile', async () => {
    mocks.getSession.mockResolvedValue(sessionFor(['user']));

    const response = await GET(requestTo('/auth/callback'));

    expect(redirectLocation(response)).toBe(
      'http://localhost:3000/admin/user/profile',
    );
  });

  test('Should preserve an allowed admin next path', async () => {
    mocks.getSession.mockResolvedValue(sessionFor(['admin']));

    const response = await GET(
      requestTo('/auth/callback?next=%2Fadmin%2Fusers'),
    );

    expect(redirectLocation(response)).toBe('http://localhost:3000/admin/users');
  });

  test('Should ignore a next path outside the admin area for admins', async () => {
    mocks.getSession.mockResolvedValue(sessionFor(['admin']));

    const response = await GET(
      requestTo('/auth/callback?next=%2Fauth%2Flogin'),
    );

    expect(redirectLocation(response)).toBe('http://localhost:3000/admin/dashboard');
  });

  test('Should preserve an allowed profile next path for regular users', async () => {
    mocks.getSession.mockResolvedValue(sessionFor(['user']));

    const response = await GET(
      requestTo('/auth/callback?next=%2Fadmin%2Fuser%2Fprofile%2Fedit'),
    );

    expect(redirectLocation(response)).toBe(
      'http://localhost:3000/admin/user/profile/edit',
    );
  });

  test('Should ignore a next path outside the user profile for regular users', async () => {
    mocks.getSession.mockResolvedValue(sessionFor(['user']));

    const response = await GET(
      requestTo('/auth/callback?next=%2Fadmin%2Fdashboard'),
    );

    expect(redirectLocation(response)).toBe(
      'http://localhost:3000/admin/user/profile',
    );
  });

  test('Should ignore an external next path', async () => {
    mocks.getSession.mockResolvedValue(sessionFor(['admin']));

    const response = await GET(
      requestTo('/auth/callback?next=%2F%2Fevil.example.com'),
    );

    expect(redirectLocation(response)).toBe('http://localhost:3000/admin/dashboard');
  });

  test('Should send unauthenticated visitors back to login', async () => {
    mocks.getSession.mockResolvedValue(null);

    const response = await GET(requestTo('/auth/callback'));

    expect(redirectLocation(response)).toBe(
      'http://localhost:3000/auth/login?error=google',
    );
  });

  test('Should send inactive users back to login', async () => {
    mocks.getSession.mockResolvedValue(sessionFor(['user'], false));

    const response = await GET(requestTo('/auth/callback'));

    expect(redirectLocation(response)).toBe(
      'http://localhost:3000/auth/login?error=google',
    );
  });

  test('Should forward OAuth errors to the login page', async () => {
    const response = await GET(requestTo('/auth/callback?error=access_denied'));

    expect(redirectLocation(response)).toBe(
      'http://localhost:3000/auth/login?error=access_denied',
    );
    expect(mocks.getSession).not.toHaveBeenCalled();
  });
});
