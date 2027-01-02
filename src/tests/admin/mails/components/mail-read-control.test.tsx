const mocks = vi.hoisted(() => ({
  updateMailReadStateAction: vi.fn(),
  refresh: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}));

vi.mock('@/app/admin/mails/(actions)', () => ({
  updateMailReadStateAction: mocks.updateMailReadStateAction,
}));

import { MailReadControl } from '@/app/admin/mails/(components)/mail-read-control';
import { TooltipProvider } from '@/components/ui/tooltip';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const renderComponent = (
  props: Partial<Parameters<typeof MailReadControl>[0]> = {},
) =>
  render(
    <MailReadControl
      mailId="mail_test_0001"
      initialIsRead={false}
      {...props}
    />,
    { wrapper: TooltipProvider },
  );

describe('Tests on MailReadControl', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.updateMailReadStateAction.mockResolvedValue({
      ok: true,
      message: 'Mail marked as read successfully',
      statusCode: 200,
    });
  });

  test('Should show the unread status when the mail is unread', () => {
    renderComponent();

    expect(screen.getByLabelText('Unread mail')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Mark as read' }),
    ).toBeInTheDocument();
  });

  test('Should show the read status when the mail is read', () => {
    renderComponent({ initialIsRead: true });

    expect(screen.getByLabelText('Read mail')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Mark as unread' }),
    ).toBeInTheDocument();
  });

  test('Should mark an unread mail as read automatically when opening the details', async () => {
    renderComponent({ autoMarkAsRead: true });

    await waitFor(() => {
      expect(mocks.updateMailReadStateAction).toHaveBeenCalledWith(
        'mail_test_0001',
        true,
      );
    });
    expect(mocks.refresh).toHaveBeenCalled();
    expect(
      await screen.findByRole('button', { name: 'Mark as unread' }),
    ).toBeInTheDocument();
  });

  test('Should not auto-mark a mail that is already read', async () => {
    renderComponent({ initialIsRead: true, autoMarkAsRead: true });

    await Promise.resolve();

    expect(mocks.updateMailReadStateAction).not.toHaveBeenCalled();
  });

  test('Should not auto-mark when autoMarkAsRead is not enabled', async () => {
    renderComponent();

    await Promise.resolve();

    expect(mocks.updateMailReadStateAction).not.toHaveBeenCalled();
  });

  test('Should toggle a read mail back to unread', async () => {
    mocks.updateMailReadStateAction.mockResolvedValue({
      ok: true,
      message: 'Mail marked as unread successfully',
      statusCode: 200,
    });

    renderComponent({ initialIsRead: true });

    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Mark as unread' }));

    await waitFor(() => {
      expect(mocks.updateMailReadStateAction).toHaveBeenCalledWith(
        'mail_test_0001',
        false,
      );
    });
    expect(mocks.toastSuccess).toHaveBeenCalledWith(
      'Mail marked as unread successfully',
    );
    expect(
      screen.getByRole('button', { name: 'Mark as read' }),
    ).toBeInTheDocument();
    expect(mocks.refresh).toHaveBeenCalled();
  });

  test('Should mark an unread mail as read manually', async () => {
    renderComponent();

    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Mark as read' }));

    await waitFor(() => {
      expect(mocks.updateMailReadStateAction).toHaveBeenCalledWith(
        'mail_test_0001',
        true,
      );
    });
    expect(
      await screen.findByRole('button', { name: 'Mark as unread' }),
    ).toBeInTheDocument();
  });

  test('Should show an error toast when the action fails', async () => {
    mocks.updateMailReadStateAction.mockResolvedValue({
      ok: false,
      message: 'Mail not found',
      statusCode: 404,
    });

    renderComponent();

    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Mark as read' }));

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith('Mail not found');
    });
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});
