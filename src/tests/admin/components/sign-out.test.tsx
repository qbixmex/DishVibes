import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SignOut } from '@/app/admin/(components)/sign-out';

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mocks.push,
    refresh: mocks.refresh,
  }),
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

describe('Tests on <SignOut /> header component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.signOut.mockResolvedValue({
      data: { success: true },
      error: null,
    });
  });

  test('Should sign out and redirect to the login page', async () => {
    const { toast } = await import('sonner');
    const user = userEvent.setup();

    render(
      <TooltipProvider>
        <SignOut />
      </TooltipProvider>,
    );

    await user.click(screen.getByRole('button', { name: /close session/i }));

    await waitFor(() => {
      expect(mocks.signOut).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith('Signed out successfully');
      expect(mocks.push).toHaveBeenCalledWith('/auth/login');
      expect(mocks.refresh).toHaveBeenCalled();
    });
  });
});
