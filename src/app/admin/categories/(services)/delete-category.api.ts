import { removeCategory } from './categories.repository';

export type DeleteCategoryApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

export const deleteCategoryApi = async (
  categoryId: string,
): DeleteCategoryApiResult => {
  try {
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
