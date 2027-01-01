import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SidebarProvider } from '@/components/ui/sidebar';
import { NavUser } from '@/app/admin/(components)/admin-panel/nav-user';

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  hardRedirect: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mocks.push,
  }),
}));

vi.mock('@/lib/navigation', () => ({
  hardRedirect: mocks.hardRedirect,
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/lib/auth-client', () => ({
  authClient: {
    signOut: mocks.signOut,
  },
}));

vi.mock('@/hooks/use-mobile', () => ({
  useIsMobile: () => false,
}));

const user = {
  name: 'James Stewart',
  email: 'james@example.com',
};

const renderComponent = () => {
  const userEventInstance = userEvent.setup();

  render(
    <SidebarProvider>
      <NavUser user={user} />
    </SidebarProvider>,
  );

  return { user: userEventInstance };
};

describe('Tests on <NavUser /> sidebar component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.signOut.mockResolvedValue({
      data: { success: true },
      error: null,
    });
  });

  test('Should sign out and redirect to the login page', async () => {
    const { toast } = await import('sonner');
    const { user: userEventInstance } = renderComponent();

    await userEventInstance.click(
      screen.getByRole('button', { name: /james stewart/i }),
    );
    await userEventInstance.click(
      await screen.findByRole('menuitem', { name: /close session/i }),
    );

    await waitFor(() => {
      expect(mocks.signOut).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith('Signed out successfully');
      expect(mocks.hardRedirect).toHaveBeenCalledWith('/auth/login');
    });
  });
});
