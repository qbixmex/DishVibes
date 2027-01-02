const { mockReplace } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
}));

let currentSearch = '';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(currentSearch),
  usePathname: () => '/admin/mails',
  useRouter: () => ({ replace: mockReplace }),
}));

import { MailsPerPage } from '@/app/admin/mails/(components)/mails-per-page';
import { fireEvent, render, screen } from '@testing-library/react';

const renderComponent = (search = '') => {
  currentSearch = search;

  return render(<MailsPerPage />);
};

describe('Tests on MailsPerPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentSearch = '';
  });

  test('Should render every page size option', () => {
    renderComponent();

    for (const option of ['10', '25', '50', '100', 'all']) {
      expect(
        screen.getByRole('option', {
          name: option === 'all' ? 'All' : `${option} per page`,
        }),
      ).toBeInTheDocument();
    }
  });

  test('Should default to 10 per page', () => {
    renderComponent();

    expect(screen.getByLabelText('Mails per page')).toHaveValue('10');
  });

  test('Should update the URL and reset the page when the size changes', () => {
    renderComponent('query=jane&page=3');

    fireEvent.change(screen.getByLabelText('Mails per page'), {
      target: { value: '25' },
    });

    expect(mockReplace).toHaveBeenCalledWith(
      '/admin/mails?query=jane&page=1&perPage=25',
    );
  });

  test('Should remove the parameter when going back to the default', () => {
    renderComponent('query=jane&page=2&perPage=50');

    fireEvent.change(screen.getByLabelText('Mails per page'), {
      target: { value: '10' },
    });

    expect(mockReplace).toHaveBeenCalledWith('/admin/mails?query=jane&page=1');
  });

  test('Should store the all option in the URL', () => {
    renderComponent('page=1');

    fireEvent.change(screen.getByLabelText('Mails per page'), {
      target: { value: 'all' },
    });

    expect(mockReplace).toHaveBeenCalledWith('/admin/mails?page=1&perPage=all');
  });

  test('Should ignore a size that is not allowed', () => {
    renderComponent('perPage=16');

    expect(screen.getByLabelText('Mails per page')).toHaveValue('10');
  });
});
