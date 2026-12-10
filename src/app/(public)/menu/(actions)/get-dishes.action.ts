import {
  fetchPublicCategories,
  fetchPublicDishCatalog,
} from "../../(services)";
import { isFeaturedCategory, resolveCategory } from "@/lib/categories";
import type { PublicDish } from "@/shared/interfaces/dish.interface";
import { searchDishes } from "@/lib/dish-search";

type ResponseAction = Promise<{
  success: boolean;
  error: null | string;
  dishes: PublicDish[];
  pagination: null | {
    currentPage: number;
    totalPages: number;
  }
}>;

const shuffle = (items: PublicDish[]): PublicDish[] => {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));

    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
};

const orderDishes = (items: PublicDish[], randomize: boolean): PublicDish[] => {
  const featuredDishes = items.filter((dish) => dish.featured);
  const regularDishes = items.filter((dish) => !dish.featured);

  if (!randomize) {
    return [...featuredDishes, ...regularDishes];
  }

  return [...shuffle(featuredDishes), ...shuffle(regularDishes)];
};

const toPositiveInteger = (value: number, fallback: number): number => {
  if (!Number.isFinite(value)) return fallback;

  const integer = Math.trunc(value);

  return integer > 0 ? integer : fallback;
};

export const getDishesAction = async ({
  category,
  search,
  page = 1,
  take = 4,
}: {
  category?: string | null;
  search?: string | null;
  page?: number,
  take?: number;
}): ResponseAction => {
  const requestedPage = toPositiveInteger(page, 1);
  const pageSize = toPositiveInteger(take, 4);
  const searchTerm = search?.trim() ?? '';
  const [categories, catalog] = await Promise.all([
    fetchPublicCategories(),
    fetchPublicDishCatalog(),
  ]);
  const resolvedCategory = resolveCategory(categories, category);

  if (category && !resolvedCategory) {
    return {
      success: false,
      error: 'There is no dishes with selected category',
      dishes: [],
      pagination: null,
    };
  }

  const belongsToCategory = (dish: PublicDish): boolean => {
    if (!resolvedCategory) return true;
    if (isFeaturedCategory(resolvedCategory)) return dish.featured;

    return dish.categoryId === resolvedCategory.id;
  };

  const filteredDishes = searchTerm
    ? searchDishes(categories, catalog, searchTerm).dishes.filter(belongsToCategory)
    : catalog.filter(belongsToCategory);

  if (filteredDishes.length === 0) {
    return {
      success: false,
      error: searchTerm
        ? 'There is no dishes matching your search'
        : 'There is no dishes with selected category',
      dishes: [],
      pagination: null,
    };
  }

  // Without a category the whole list is randomized, but featured dishes
  // always come first. With a category the original order is preserved.
  // Search results keep their relevance order.
  const orderedDishes = searchTerm
    ? filteredDishes
    : orderDishes(filteredDishes, !resolvedCategory);
  const totalPages = Math.ceil(orderedDishes.length / pageSize);
  const currentPage = Math.min(requestedPage, totalPages);
  const start = (currentPage - 1) * pageSize;
  const paginatedDishes = orderedDishes.slice(start, start + pageSize);

  return {
    success: true,
    error: null,
    dishes: paginatedDishes,
    pagination: {
      currentPage,
      totalPages,
    },
  };
};
