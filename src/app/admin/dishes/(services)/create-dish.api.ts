import type { Dish } from '@/shared/interfaces/dish.interface';
import { isPrismaErrorCode } from '@/lib/prisma-errors';
import { getDishUniqueConstraintMessage } from './dish-errors';
import {
  getNextSortOrder,
  insertDish,
  nameExists,
  slugExists,
  sortOrderExists,
} from './dishes.repository';

export type CreateDishApiInput = Readonly<{
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  price: number;
  categoryId: string;
  featured: boolean;
  isActive: boolean;
  aliases: string[];
  sortOrder?: number;
}>;

export type CreateDishApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  dish: Dish | null;
}>;

export const createDishApi = async (
  data: CreateDishApiInput,
): CreateDishApiResult => {
  try {
    if (await nameExists(data.name)) {
      return {
        ok: false,
        message: 'A dish with this name already exists',
        statusCode: 409,
        dish: null,
      };
    }

    if (await slugExists(data.slug)) {
      return {
        ok: false,
        message: 'A dish with this slug already exists',
        statusCode: 409,
        dish: null,
      };
    }

    if (
      data.sortOrder !== undefined &&
      (await sortOrderExists(data.categoryId, data.sortOrder))
    ) {
      return {
        ok: false,
        message: 'This order is already used by another dish in this category',
        statusCode: 409,
        dish: null,
      };
    }

    const dish = await insertDish({
      name: data.name,
      slug: data.slug,
      description: data.description,
      imageUrl: data.imageUrl,
      price: data.price,
      categoryId: data.categoryId,
      featured: data.featured,
      isActive: data.isActive,
      aliases: data.aliases,
      sortOrder: data.sortOrder ?? (await getNextSortOrder(data.categoryId)),
    });

    return {
      ok: true,
      statusCode: 201,
      message: 'Dish created successfully',
      dish,
    };
  } catch (error) {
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
      message: 'Dish could not be created',
      statusCode: 500,
      dish: null,
    };
  }
};
