import type { Category } from '@/shared/interfaces/category.interface';

export const categoriesMock: Category[] = [
  {
    id: 'cat_test_0001',
    name: 'Burgers',
    slug: 'burgers',
    aliases: ['burger', 'hamburgers', 'cheeseburger', 'patty'],
    icon: 'Hamburger',
    sortOrder: 1,
    createdAt: new Date('2025-01-01T10:00:00.000Z'),
    updatedAt: new Date('2025-02-01T10:00:00.000Z'),
  },
  {
    id: 'cat_test_0002',
    name: 'Pizza',
    slug: 'pizza',
    aliases: [],
    icon: 'Pizza',
    sortOrder: 2,
    createdAt: new Date('2025-03-01T10:00:00.000Z'),
    updatedAt: new Date('2025-04-01T10:00:00.000Z'),
  },
];

export const createCategoryFormData = (
  overrides: Record<string, string> = {},
): FormData => {
  const values: Record<string, string> = {
    name: 'Burgers',
    slug: 'burgers',
    aliases: JSON.stringify(['burger', 'patty']),
    icon: 'Hamburger',
    sortOrder: '1',
    ...overrides,
  };

  const formData = new FormData();

  for (const [key, value] of Object.entries(values)) {
    formData.append(key, value);
  }

  return formData;
};
