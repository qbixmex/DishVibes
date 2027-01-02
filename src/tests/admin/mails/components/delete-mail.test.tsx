const mocks = vi.hoisted(() => ({
  deleteMailAction: vi.fn(),
  refresh: vi.fn(),
  replace: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    refresh: mocks.refresh,
    replace: mocks.replace,
  }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}));

vi.mock('@/app/admin/mails/(actions)', () => ({
  deleteMailAction: mocks.deleteMailAction,
}));

import { DeleteMail } from '@/app/admin/mails/(components)/delete-mail';
import { TooltipProvider } from '@/components/ui/tooltip';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const renderComponent = (
  props: Partial<Parameters<typeof DeleteMail>[0]> = {},
) =>
  render(
    <DeleteMail
      mailId="mail_test_0001"
      senderEmail="jane.doe@example.com"
      {...props}
    />,
    { wrapper: TooltipProvider },
  );

const openDialog = async () => {
  const user = userEvent.setup();

  await user.click(screen.getByRole('button', { name: /delete mail/i }));

  return user;
};

describe('Tests on DeleteMail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.deleteMailAction.mockResolvedValue({
      ok: true,
      message: 'Mail deleted successfully',
      statusCode: 200,
    });
  });

  test('Should render the delete trigger', () => {
    renderComponent();

    expect(
      screen.getByRole('button', { name: /delete mail/i }),
    ).toBeInTheDocument();
  });

  test('Should show the sender email in the confirmation dialog', async () => {
    renderComponent();

    await openDialog();

    expect(
      screen.getByText(/delete the mail from jane\.doe@example\.com/i),
    ).toBeInTheDocument();
  });

  test('Should delete the mail and refresh the list on confirm', async () => {
    renderComponent();

    const user = await openDialog();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.deleteMailAction).toHaveBeenCalledWith('mail_test_0001');
    });

    expect(mocks.toastSuccess).toHaveBeenCalledWith(
      'Mail deleted successfully',
    );
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  test('Should redirect back to the list after deleting from the details page', async () => {
    renderComponent({ redirectTo: '/admin/mails' });

    const user = await openDialog();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith('/admin/mails');
    });
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  test('Should show an error toast and keep the page when the action fails', async () => {
    mocks.deleteMailAction.mockResolvedValue({
      ok: false,
      message: 'Mail not found',
      statusCode: 404,
    });

    renderComponent();

    const user = await openDialog();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith('Mail not found');
    });
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});
