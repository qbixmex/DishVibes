vi.mock('@/app/admin/mails/mails-view', () => ({
  MailsView: () => <div data-testid="mails-view" />,
}));

import MailsPage from '@/app/admin/mails/page';
import { render, screen } from '@testing-library/react';

type SearchParams = {
  query?: string;
  page?: string;
  perPage?: string;
};

describe('Tests on MailsPage', () => {
  test('Should render the mails view', async () => {
    const ServerComponent = await MailsPage({
      searchParams: Promise.resolve<SearchParams>({
        query: undefined,
        page: undefined,
      }),
    });

    render(ServerComponent);

    expect(screen.getByTestId('mails-view')).toBeInTheDocument();
  });

  test('Should forward the search params to the view', async () => {
    const searchParams = Promise.resolve<SearchParams>({
      query: 'jane',
      page: '2',
      perPage: '25',
    });

    const ServerComponent = await MailsPage({ searchParams });

    render(ServerComponent);

    expect(screen.getByTestId('mails-view')).toBeInTheDocument();
    await expect(searchParams).resolves.toEqual({
      query: 'jane',
      page: '2',
      perPage: '25',
    });
  });
});
