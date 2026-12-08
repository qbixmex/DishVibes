import { countCategoryDishes, removeCategory } from './categories.repository';

export type DeleteCategoryApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

export const deleteCategoryApi = async (
  categoryId: string,
): DeleteCategoryApiResult => {
  try {
    const dishCount = await countCategoryDishes(categoryId);

    if (dishCount > 0) {
      return {
        ok: false,
        message:
          dishCount === 1
            ? 'This category still has 1 dish assigned'
            : `This category still has ${dishCount} dishes assigned`,
        statusCode: 409,
      };
    }

    const deleted = await removeCategory(categoryId);

    if (!deleted) {
      return {
        ok: false,
        message: 'Category not found',
        statusCode: 404,
      };
    }

    return {
      ok: true,
      statusCode: 200,
      message: 'Category deleted successfully',
    };
  } catch {
    return {
      ok: false,
      message: 'Category could not be deleted',
      statusCode: 500,
    };
  }
};
