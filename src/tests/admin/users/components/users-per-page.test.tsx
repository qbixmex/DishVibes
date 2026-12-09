const { mockReplace } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
}));

let currentSearch = '';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(currentSearch),
  usePathname: () => '/admin/users',
  useRouter: () => ({ replace: mockReplace }),
}));

import { UsersPerPage } from '@/app/admin/users/(components)/users-per-page';
import { fireEvent, render, screen } from '@testing-library/react';

const renderComponent = (search = '') => {
  currentSearch = search;

  return render(<UsersPerPage />);
};

describe('Tests on UsersPerPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentSearch = '';
  });

  test('Should render every page size option', () => {
    renderComponent();

    for (const option of ['8', '12', '24', '50', '100', 'all']) {
      expect(
        screen.getByRole('option', {
          name: option === 'all' ? 'All' : `${option} per page`,
        }),
      ).toBeInTheDocument();
    }
  });

  test('Should default to 8 per page', () => {
    renderComponent();

    expect(screen.getByLabelText('Users per page')).toHaveValue('8');
  });

  test('Should update the URL and reset the page when the size changes', () => {
    renderComponent('query=mia&page=3');

    fireEvent.change(screen.getByLabelText('Users per page'), {
      target: { value: '12' },
    });

    expect(mockReplace).toHaveBeenCalledWith(
      '/admin/users?query=mia&page=1&perPage=12',
    );
  });

  test('Should remove the parameter when going back to the default', () => {
    renderComponent('query=mia&page=2&perPage=24');

    fireEvent.change(screen.getByLabelText('Users per page'), {
      target: { value: '8' },
    });

    expect(mockReplace).toHaveBeenCalledWith('/admin/users?query=mia&page=1');
  });

  test('Should store the all option in the URL', () => {
    renderComponent('page=1');

    fireEvent.change(screen.getByLabelText('Users per page'), {
      target: { value: 'all' },
    });

    expect(mockReplace).toHaveBeenCalledWith(
      '/admin/users?page=1&perPage=all',
    );
  });

  test('Should ignore a size that is not allowed', () => {
    renderComponent('perPage=16');

    expect(screen.getByLabelText('Users per page')).toHaveValue('8');
  });
});
