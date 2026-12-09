const { mockReplace } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
}));

let currentSearch = '';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(currentSearch),
  usePathname: () => '/admin/dishes',
  useRouter: () => ({ replace: mockReplace }),
}));

import { DishesPerPage } from '@/app/admin/dishes/(components)/dishes-per-page';
import { fireEvent, render, screen } from '@testing-library/react';

const renderComponent = (hasCategory = false, search = '') => {
  currentSearch = search;

  return render(<DishesPerPage hasCategory={hasCategory} />);
};

describe('Tests on DishesPerPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentSearch = '';
  });

  test('Should render every page size option for all categories', () => {
    renderComponent();

    for (const option of ['8', '12', '24', '50', '100', 'all']) {
      expect(screen.getByRole('option', { name: option === 'all' ? 'All' : `${option} per page` }))
        .toBeInTheDocument();
    }
  });

  test('Should hide 50, 100 and all for a selected category', () => {
    renderComponent(true);

    for (const option of ['8', '12', '24', 'all']) {
      expect(
        screen.getByRole('option', { name: option === 'all' ? 'All' : `${option} per page` }),
      ).toBeInTheDocument();
    }

    expect(
      screen.queryByRole('option', { name: '50 per page' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: '100 per page' }),
    ).not.toBeInTheDocument();
  });

  test('Should default to 8 per page', () => {
    renderComponent();

    expect(screen.getByLabelText('Dishes per page')).toHaveValue('8');
  });

  test('Should update the URL and reset the page when the size changes', () => {
    renderComponent(false, 'query=pizza&page=3');

    fireEvent.change(screen.getByLabelText('Dishes per page'), {
      target: { value: '12' },
    });

    expect(mockReplace).toHaveBeenCalledWith(
      '/admin/dishes?query=pizza&page=1&perPage=12',
    );
  });

  test('Should remove the parameter when going back to the default', () => {
    renderComponent(false, 'query=pizza&page=2&perPage=24');

    fireEvent.change(screen.getByLabelText('Dishes per page'), {
      target: { value: '8' },
    });

    expect(mockReplace).toHaveBeenCalledWith('/admin/dishes?query=pizza&page=1');
  });

  test('Should store the all option in the URL', () => {
    renderComponent(false, 'page=1');

    fireEvent.change(screen.getByLabelText('Dishes per page'), {
      target: { value: 'all' },
    });

    expect(mockReplace).toHaveBeenCalledWith(
      '/admin/dishes?page=1&perPage=all',
    );
  });

  test('Should ignore a size that is not allowed in the category view', () => {
    renderComponent(true, 'perPage=100');

    expect(screen.getByLabelText('Dishes per page')).toHaveValue('8');
  });
});
