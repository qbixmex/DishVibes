import { render, screen } from '@testing-library/react';
import { AdminBreadcrumb } from '@/app/admin/(components)/admin-panel/site-header/breadcrumb';

const DISH_ID = 'd2f9d32f-fa53-4848-a8dc-675fce14641a';

const mocks = vi.hoisted(() => ({ pathname: '/admin/dashboard' }));

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname,
}));

describe('Tests on <AdminBreadcrumb /> component', () => {
  beforeEach(() => {
    mocks.pathname = '/admin/dashboard';
  });

  test('Should always link Admin to the admin root', () => {
    render(<AdminBreadcrumb />);

    expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute(
      'href',
      '/admin',
    );
  });

  test('Should render the current page as a non-clickable item', () => {
    render(<AdminBreadcrumb />);

    const currentPage = screen.getByText('Dashboard');

    expect(currentPage).toHaveAttribute('aria-current', 'page');
    expect(currentPage.tagName).toBe('SPAN');
    expect(currentPage).not.toHaveAttribute('href');
  });

  test('Should link the list page when on a detail page', () => {
    mocks.pathname = `/admin/dishes/${DISH_ID}`;

    render(<AdminBreadcrumb />);

    expect(screen.getByRole('link', { name: 'Dishes' })).toHaveAttribute(
      'href',
      '/admin/dishes',
    );
    expect(screen.getByText(DISH_ID)).toHaveAttribute('aria-current', 'page');
  });

  test('Should not render a link for segments without their own route', () => {
    mocks.pathname = `/admin/categories/edit/${DISH_ID}`;

    render(<AdminBreadcrumb />);

    expect(
      screen.getByRole('link', { name: 'Categories' }),
    ).toHaveAttribute('href', '/admin/categories');
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Edit' }),
    ).not.toBeInTheDocument();
  });
});
