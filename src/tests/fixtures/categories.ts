import type { PublicCategory } from '@/shared/interfaces/category.interface';

export const firstCategoryId = '1eb02c49';

export const categories: PublicCategory[] = [
  {
    id: firstCategoryId,
    name: 'Featured',
    slug: 'featured',
    aliases: ['featured', 'feature', 'popular', 'trending'],
    icon: 'LayoutGrid',
  },
  {
    id: '4fbe4d4d',
    name: 'Pizza',
    slug: 'pizza',
    aliases: ['pizza', 'pizzas'],
    icon: 'Pizza',
  },
  {
    id: '9deba07b',
    name: 'Burgers',
    slug: 'burgers',
    aliases: [
      'burger',
      'burgers',
      'hamburger',
      'hamburgers',
      'hamburguer',
      'hamburguers',
      'hamburguesa',
      'hamburguesas',
    ],
    icon: 'Hamburger',
  },
  {
    id: 'a062ff22',
    name: 'Chicken',
    slug: 'chicken',
    aliases: ['chicken', 'chickens', 'pollo', 'wings', 'tenders'],
    icon: 'Drumstick',
  },
  {
    id: '6b0991d5',
    name: 'Pasta',
    slug: 'pasta',
    aliases: ['pasta', 'pastas', 'fideos'],
    icon: 'Soup',
  },
  {
    id: '657042b9',
    name: 'Desserts',
    slug: 'desserts',
    aliases: ['dessert', 'desserts', 'postre', 'postres', 'sweets'],
    icon: 'CakeSlice',
  },
  {
    id: 'b2f49343',
    name: 'Salads',
    slug: 'salads',
    aliases: ['salad', 'salads', 'ensalada', 'ensaladas'],
    icon: 'Salad',
  },
  {
    id: 'e44a3d9e',
    name: 'Sides',
    slug: 'sides',
    aliases: ['side', 'sides', 'guarnicion', 'guarniciones'],
    icon: 'UtensilsCrossed',
  },
  {
    id: 'm34anx5r',
    name: 'Drinks',
    slug: 'drinks',
    aliases: ['drink', 'drinks', 'bebida', 'bebidas', 'soda', 'juice'],
    icon: 'CupSoda',
  },
];
