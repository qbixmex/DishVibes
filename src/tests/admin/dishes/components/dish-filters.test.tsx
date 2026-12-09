const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  searchParams: { value: '' },
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mocks.searchParams.value),
  usePathname: () => '/admin/dishes',
  useRouter: () => ({ replace: mocks.replace }),
}));

import { DishFilters } from '@/app/admin/dishes/(components)/dish-filters';
import type { DishCategoryOption } from '@/app/admin/dishes/(services)';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const categoryOptions: DishCategoryOption[] = [
  { id: 'cat_test_0001', name: 'Pizza', slug: 'pizza' },
  { id: 'cat_test_0002', name: 'Burgers', slug: 'burgers' },
];

const renderComponent = (searchParams = '') => {
  const user = userEvent.setup();

  mocks.searchParams.value = searchParams;

  render(<DishFilters categoryOptions={categoryOptions} />);

  return {
    user,
    categorySelect: screen.getByLabelText('Filter by category'),
    featuredSelect: screen.getByLabelText('Filter by featured'),
  };
};

describe('Tests on DishFilters', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.searchParams.value = '';
  });

  test('Should render the category options from the props', () => {
    renderComponent();

    expect(
      screen.getByRole('option', { name: 'All categories' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Pizza' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Burgers' })).toBeInTheDocument();
  });

  test('Should render the featured options', () => {
    renderComponent();

    expect(
      screen.getByRole('option', { name: 'All dishes' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Featured' })).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'Not featured' }),
    ).toBeInTheDocument();
  });

  test('Should reflect the current category from the URL', () => {
    const { categorySelect } = renderComponent('category=cat_test_0002');

    expect(categorySelect).toHaveValue('cat_test_0002');
  });

  test('Should reflect the current featured value from the URL', () => {
    const { featuredSelect } = renderComponent('featured=false');

    expect(featuredSelect).toHaveValue('false');
  });

  test('Should set the category param and reset the page when changing the category', async () => {
    const { user, categorySelect } = renderComponent('page=3');

    await user.selectOptions(categorySelect, 'cat_test_0001');

    expect(mocks.replace).toHaveBeenCalledTimes(1);
    expect(mocks.replace).toHaveBeenCalledWith(
      '/admin/dishes?page=1&category=cat_test_0001',
    );
  });

  test('Should remove the category param when selecting all categories', async () => {
    const { user, categorySelect } = renderComponent(
      'category=cat_test_0001&page=2',
    );

    await user.selectOptions(categorySelect, '');

    expect(mocks.replace).toHaveBeenCalledWith('/admin/dishes?page=1');
  });

  test('Should set the featured param and reset the page', async () => {
    const { user, featuredSelect } = renderComponent('page=4');

    await user.selectOptions(featuredSelect, 'true');

    expect(mocks.replace).toHaveBeenCalledWith(
      '/admin/dishes?page=1&featured=true',
    );
  });

  test('Should update the featured param without dropping other filters', async () => {
    const { user, featuredSelect } = renderComponent(
      'category=cat_test_0001&featured=true&page=1',
    );

    await user.selectOptions(featuredSelect, 'false');

    expect(mocks.replace).toHaveBeenCalledWith(
      '/admin/dishes?category=cat_test_0001&featured=false&page=1',
    );
  });

  test('Should remove the featured param when selecting all dishes', async () => {
    const { user, featuredSelect } = renderComponent(
      'category=cat_test_0001&featured=true&page=2',
    );

    await user.selectOptions(featuredSelect, '');

    expect(mocks.replace).toHaveBeenCalledWith(
      '/admin/dishes?category=cat_test_0001&page=1',
    );
  });
});
