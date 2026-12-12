import { buildAdminBreadcrumbs } from '@/lib/admin-breadcrumbs';

const DISH_ID = 'd2f9d32f-fa53-4848-a8dc-675fce14641a';

describe('Tests on buildAdminBreadcrumbs', () => {
  test('Should return no items for the admin root', () => {
    expect(buildAdminBreadcrumbs('/admin')).toEqual([]);
    expect(buildAdminBreadcrumbs('/admin/')).toEqual([]);
  });

  test('Should build a single current item for a list page', () => {
    expect(buildAdminBreadcrumbs('/admin/dashboard')).toEqual([
      { label: 'Dashboard', href: '/admin/dashboard', isCurrent: true },
    ]);
  });

  test('Should link the list page when on a detail page', () => {
    expect(buildAdminBreadcrumbs(`/admin/dishes/${DISH_ID}`)).toEqual([
      { label: 'Dishes', href: '/admin/dishes', isCurrent: false },
      { label: DISH_ID, href: null, isCurrent: true },
    ]);
  });

  test('Should link the list page when on a create page', () => {
    expect(buildAdminBreadcrumbs('/admin/dishes/create')).toEqual([
      { label: 'Dishes', href: '/admin/dishes', isCurrent: false },
      { label: 'Create', href: null, isCurrent: true },
    ]);
  });

  test('Should not link segments without their own route', () => {
    expect(buildAdminBreadcrumbs(`/admin/categories/edit/${DISH_ID}`)).toEqual(
      [
        { label: 'Categories', href: '/admin/categories', isCurrent: false },
        { label: 'Edit', href: null, isCurrent: false },
        { label: DISH_ID, href: null, isCurrent: true },
      ],
    );
  });

  test('Should keep URL encoded segments decoded', () => {
    expect(buildAdminBreadcrumbs('/admin/dishes/caf%C3%A9')).toEqual([
      { label: 'Dishes', href: '/admin/dishes', isCurrent: false },
      { label: 'café', href: null, isCurrent: true },
    ]);
  });
});
