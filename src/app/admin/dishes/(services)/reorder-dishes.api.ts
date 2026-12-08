import { reorderDishes } from './dishes.repository';

export type ReorderDishesApiInput = Readonly<{
  categoryId: string;
  orderedIds: string[];
}>;

export type ReorderDishesApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

export const reorderDishesApi = async ({
  categoryId,
  orderedIds,
}: ReorderDishesApiInput): ReorderDishesApiResult => {
  try {
    const result = await reorderDishes(categoryId, orderedIds);

    if (!result.ok) {
      if (result.reason === 'category-not-found') {
        return {
          ok: false,
          message: 'Category not found',
          statusCode: 404,
        };
      }

      return {
        ok: false,
        message: 'The dish list is out of date. Refresh and try again.',
        statusCode: 400,
      };
    }

    return {
      ok: true,
      statusCode: 200,
      message: 'Dishes reordered successfully',
    };
  } catch {
    return {
      ok: false,
      message: 'Dishes could not be reordered',
      statusCode: 500,
    };
  }
};
