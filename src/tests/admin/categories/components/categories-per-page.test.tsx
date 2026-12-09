const { mockReplace } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
}));

let currentSearch = '';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(currentSearch),
  usePathname: () => '/admin/categories',
  useRouter: () => ({ replace: mockReplace }),
}));

import { CategoriesPerPage } from '@/app/admin/categories/(components)/categories-per-page';
import { fireEvent, render, screen } from '@testing-library/react';

const renderComponent = (search = '') => {
  currentSearch = search;

  return render(<CategoriesPerPage />);
};

describe('Tests on CategoriesPerPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentSearch = '';
  });

  test('Should render every page size option', () => {
    renderComponent();

    for (const option of ['12', '24', '50', '100', 'all']) {
      expect(
        screen.getByRole('option', {
          name: option === 'all' ? 'All' : `${option} per page`,
        }),
      ).toBeInTheDocument();
    }
  });

  test('Should default to 12 per page', () => {
    renderComponent();

    expect(screen.getByLabelText('Categories per page')).toHaveValue('12');
  });

  test('Should update the URL and reset the page when the size changes', () => {
    renderComponent('query=burger&page=3');

    fireEvent.change(screen.getByLabelText('Categories per page'), {
      target: { value: '24' },
    });

    expect(mockReplace).toHaveBeenCalledWith(
      '/admin/categories?query=burger&page=1&perPage=24',
    );
  });

  test('Should remove the parameter when going back to the default', () => {
    renderComponent('query=burger&page=2&perPage=50');

    fireEvent.change(screen.getByLabelText('Categories per page'), {
      target: { value: '12' },
    });

    expect(mockReplace).toHaveBeenCalledWith(
      '/admin/categories?query=burger&page=1',
    );
  });

  test('Should store the all option in the URL', () => {
    renderComponent('page=1');

    fireEvent.change(screen.getByLabelText('Categories per page'), {
      target: { value: 'all' },
    });

    expect(mockReplace).toHaveBeenCalledWith(
      '/admin/categories?page=1&perPage=all',
    );
  });

  test('Should ignore a size that is not allowed', () => {
    renderComponent('perPage=16');

    expect(screen.getByLabelText('Categories per page')).toHaveValue('12');
  });
});
