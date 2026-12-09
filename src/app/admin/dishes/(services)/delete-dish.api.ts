import { removeDish } from './dishes.repository';

export type DeleteDishApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
}>;

export const deleteDishApi = async (
  dishId: string,
): DeleteDishApiResult => {
  try {
    const deleted = await removeDish(dishId);

    if (!deleted) {
      return {
        ok: false,
        message: 'Dish not found',
        statusCode: 404,
      };
    }

    return {
      ok: true,
      statusCode: 200,
      message: 'Dish deleted successfully',
    };
  } catch {
    return {
      ok: false,
      message: 'Dish could not be deleted',
      statusCode: 500,
    };
  }
};
