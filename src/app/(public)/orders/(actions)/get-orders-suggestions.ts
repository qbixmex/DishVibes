import {
  fetchPublicCategories,
  fetchPublicDishCatalog,
} from '@/app/(public)/(services)';
import type { OrderDishSnapshot } from "@/shared/interfaces/order.interface";

const DRINKS_CATEGORY_SLUG = 'drinks';
const SUGGESTIONS_LIMIT = 3;

type ResponseAction = Readonly<{
  success: boolean;
  errors: null | string;
  suggestions: OrderDishSnapshot[];
}>;

export const getOrderSuggestions = async (): Promise<ResponseAction> => {
  const [categories, catalog] = await Promise.all([
    fetchPublicCategories(),
    fetchPublicDishCatalog(),
  ]);
  const drinksCategory = categories.find(
    (category) => category.slug === DRINKS_CATEGORY_SLUG,
  );
  const drinks = drinksCategory
    ? catalog.filter((dish) => dish.categoryId === drinksCategory.id)
    : [];

  if (drinks.length === 0) {
    return {
      success: false,
      errors: 'There were no drinks available',
      suggestions: [],
    };
  }

  const suggestions = drinks.slice(0, SUGGESTIONS_LIMIT).map((drink) => ({
    id: drink.id,
    name: drink.name,
    slug: drink.slug,
    imageUrl: drink.imageUrl,
    description: drink.description,
    price: drink.price,
  }));

  return {
    success: true,
    errors: null,
    suggestions,
  };
};
