import type { Dish } from '@/shared/interfaces/dish.interface';
import { isPrismaErrorCode } from '@/lib/prisma-errors';
import { getDishUniqueConstraintMessage } from './dish-errors';
import {
  findDishById,
  nameExists,
  slugExists,
  sortOrderExists,
  updateDishRecord,
} from './dishes.repository';

export type UpdateDishApiInput = Partial<{
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  price: number;
  categoryId: string;
  featured: boolean;
  isActive: boolean;
  aliases: string[];
  sortOrder: number;
}>;

export type UpdateDishApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  dish: Dish | null;
}>;

const dishNotFound = (): Awaited<UpdateDishApiResult> => ({
  ok: false,
  message: 'Dish not found',
  statusCode: 404,
  dish: null,
});

export const updateDishApi = async (
  dishId: string,
  data: UpdateDishApiInput,
): UpdateDishApiResult => {
  try {
    const current = await findDishById(dishId);

    if (!current) return dishNotFound();

    if (data.name && (await nameExists(data.name, dishId))) {
      return {
        ok: false,
        message: 'A dish with this name already exists',
        statusCode: 409,
        dish: null,
      };
    }

    if (data.slug && (await slugExists(data.slug, dishId))) {
      return {
        ok: false,
        message: 'A dish with this slug already exists',
        statusCode: 409,
        dish: null,
      };
    }

    const effectiveCategoryId = data.categoryId ?? current.categoryId;
    const effectiveSortOrder = data.sortOrder ?? current.sortOrder;

    if (
      await sortOrderExists(effectiveCategoryId, effectiveSortOrder, dishId)
    ) {
      return {
        ok: false,
        message: 'This order is already used by another dish in this category',
        statusCode: 409,
        dish: null,
      };
    }

    const dish = await updateDishRecord(dishId, data);

    if (!dish) return dishNotFound();

    return {
      ok: true,
      statusCode: 200,
      message: 'Dish updated successfully',
      dish,
    };
  } catch (error) {
    if (isPrismaErrorCode(error, 'P2025')) return dishNotFound();

    if (isPrismaErrorCode(error, 'P2002')) {
      return {
        ok: false,
        message: getDishUniqueConstraintMessage(error),
        statusCode: 409,
        dish: null,
      };
    }

    if (isPrismaErrorCode(error, 'P2003')) {
      return {
        ok: false,
        message: 'The selected category does not exist',
        statusCode: 400,
        dish: null,
      };
    }

    return {
      ok: false,
      message: 'Dish could not be updated',
      statusCode: 500,
      dish: null,
    };
  }
};
