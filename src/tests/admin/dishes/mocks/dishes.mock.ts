import type {
  Dish,
  DishCategorySummary,
  DishWithCategory,
} from '@/shared/interfaces/dish.interface';

export const dishesMock: Dish[] = [
  {
    id: 'dish_test_0001',
    name: 'Truffle Burger',
    slug: 'truffle-burger',
    imageUrl: 'https://cdn.example.com/dishes/truffle-burger.png',
    description: 'A juicy beef burger with truffle sauce and melted cheese',
    price: 12.95,
    featured: true,
    isActive: true,
    aliases: ['truffle', 'burger'],
    sortOrder: 1,
    categoryId: 'cat_test_0001',
    createdAt: new Date('2025-01-01T10:00:00.000Z'),
    updatedAt: new Date('2025-02-01T10:00:00.000Z'),
  },
  {
    id: 'dish_test_0002',
    name: 'Margherita Pizza',
    slug: 'margherita-pizza',
    imageUrl: 'https://cdn.example.com/dishes/margherita-pizza.png',
    description: 'Classic pizza with tomato sauce, mozzarella and basil',
    price: 9.5,
    featured: false,
    isActive: true,
    aliases: ['pizza', 'margherita'],
    sortOrder: 2,
    categoryId: 'cat_test_0002',
    createdAt: new Date('2025-03-01T10:00:00.000Z'),
    updatedAt: new Date('2025-04-01T10:00:00.000Z'),
  },
];

const categories: DishCategorySummary[] = [
  { id: 'cat_test_0001', name: 'Burgers', slug: 'burgers' },
  { id: 'cat_test_0002', name: 'Pizza', slug: 'pizza' },
];

export const dishesWithCategoryMock: DishWithCategory[] = dishesMock.map(
  (dish) => ({
    ...dish,
    category: categories.find((category) => category.id === dish.categoryId)!,
  }),
);

export const categoryOptionsMock: DishCategorySummary[] = categories;

export const createDishFormData = (
  overrides: Record<string, string> = {},
): FormData => {
  const values: Record<string, string> = {
    name: 'Truffle Burger',
    slug: 'truffle-burger',
    description: 'A juicy beef burger with truffle sauce and melted cheese',
    imageUrl: 'https://cdn.example.com/dishes/truffle-burger.png',
    price: '12.95',
    categoryId: 'cat_test_0001',
    featured: 'false',
    isActive: 'true',
    aliases: JSON.stringify(['truffle', 'burger']),
    sortOrder: '1',
    ...overrides,
  };

  const formData = new FormData();

  for (const [key, value] of Object.entries(values)) {
    formData.append(key, value);
  }

  return formData;
};
