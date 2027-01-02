const mocks = vi.hoisted(() => ({
  fetchMailAction: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  redirect: mocks.redirect,
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/app/admin/mails/(actions)', () => ({
  fetchMailAction: mocks.fetchMailAction,
  deleteMailAction: vi.fn(),
  updateMailReadStateAction: vi.fn(),
}));

vi.mock('@/app/admin/mails/(components)/delete-mail', () => ({
  DeleteMail: ({ redirectTo }: { redirectTo?: string }) => (
    <span data-testid="delete-mail" data-redirect-to={redirectTo} />
  ),
}));

vi.mock('@/app/admin/mails/(components)/mail-read-control', () => ({
  MailReadControl: ({
    mailId,
    initialIsRead,
    autoMarkAsRead,
  }: {
    mailId: string;
    initialIsRead: boolean;
    autoMarkAsRead?: boolean;
  }) => (
    <span
      data-testid="mail-read-control"
      data-mail-id={mailId}
      data-initial-is-read={String(initialIsRead)}
      data-auto-mark-as-read={String(Boolean(autoMarkAsRead))}
    />
  ),
}));

import { MailDetailsView } from '@/app/admin/mails/[id]/mail-details-view';
import { render, screen } from '@testing-library/react';
import { mailDetailsMock } from '../mocks/mails.mock';

const renderComponent = async (id = mailDetailsMock.id) => {
  const ServerComponent = await MailDetailsView({
    params: Promise.resolve({ id }),
  });

  return render(ServerComponent);
};

describe('Tests on MailDetailsView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.fetchMailAction.mockResolvedValue({
      ok: true,
      message: 'Mail fetched successfully',
      mail: mailDetailsMock,
    });
    mocks.redirect.mockImplementation((url: string) => {
      throw new Error(`NEXT_REDIRECT:${url}`);
    });
  });

  test('Should fetch the mail by id and render the sender info', async () => {
    await renderComponent();

    expect(mocks.fetchMailAction).toHaveBeenCalledWith(mailDetailsMock.id);
    expect(
      screen.getByText('Dish Vibes <jane.doe@example.com>'),
    ).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText(mailDetailsMock.message)).toBeInTheDocument();
  });

  test('Should render the sender email and phone as actionable links', async () => {
    await renderComponent();

    expect(
      screen.getByRole('link', { name: 'jane.doe@example.com' }),
    ).toHaveAttribute('href', 'mailto:jane.doe@example.com');
    expect(
      screen.getByRole('link', { name: mailDetailsMock.phone }),
    ).toHaveAttribute('href', 'tel:+12325551232');
  });

  test('Should auto-mark the mail as read, allow toggling and redirect after delete', async () => {
    await renderComponent();

    const readControl = screen.getByTestId('mail-read-control');

    expect(readControl).toHaveAttribute('data-mail-id', mailDetailsMock.id);
    expect(readControl).toHaveAttribute('data-initial-is-read', 'false');
    expect(readControl).toHaveAttribute('data-auto-mark-as-read', 'true');

    const deleteMail = screen.getByTestId('delete-mail');

    expect(deleteMail).toHaveAttribute('data-redirect-to', '/admin/mails');
  });

  test('Should show N/A when the read timestamp is missing', async () => {
    await renderComponent();

    expect(screen.getAllByText('N/A')).toHaveLength(1);
  });

  test('Should redirect to the list with the encoded error when the mail is missing', async () => {
    mocks.fetchMailAction.mockResolvedValue({
      ok: false,
      message: 'Mail not found',
      mail: null,
    });

    await expect(renderComponent('missing')).rejects.toThrow('NEXT_REDIRECT');

    expect(mocks.redirect).toHaveBeenCalledWith(
      '/admin/mails?error=Mail%20not%20found',
    );
  });
});
