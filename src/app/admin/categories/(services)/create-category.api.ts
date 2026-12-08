import type { Category } from '@/shared/interfaces/category.interface';
import { isPrismaErrorCode } from '@/lib/prisma-errors';
import { getCategoryUniqueConstraintMessage } from './category-errors';
import {
  aliasesInUse,
  getNextSortOrder,
  insertCategory,
  nameExists,
  slugExists,
} from './categories.repository';

export type CreateCategoryApiInput = Readonly<{
  name: string;
  slug: string;
  aliases: string[];
  icon: string;
  sortOrder?: number;
}>;

export type CreateCategoryApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  category: Category | null;
}>;

export const createCategoryApi = async (
  data: CreateCategoryApiInput,
): CreateCategoryApiResult => {
  try {
    if (await nameExists(data.name)) {
      return {
        ok: false,
        message: 'A category with this name already exists',
        statusCode: 409,
        category: null,
      };
    }

    if (await slugExists(data.slug)) {
      return {
        ok: false,
        message: 'A category with this slug already exists',
        statusCode: 409,
        category: null,
      };
    }

    const conflicts = await aliasesInUse(data.aliases);

    if (conflicts.length > 0) {
      const names = [...new Set(conflicts.map((category) => category.name))];

      return {
        ok: false,
        message: `Some aliases are already used by other categories: ${names.join(', ')}`,
        statusCode: 409,
        category: null,
      };
    }

    const category = await insertCategory({
      name: data.name,
      slug: data.slug,
      aliases: data.aliases,
      icon: data.icon,
      sortOrder: data.sortOrder ?? (await getNextSortOrder()),
    });

    return {
      ok: true,
      statusCode: 201,
      message: 'Category created successfully',
      category,
    };
  } catch (error) {
    if (isPrismaErrorCode(error, 'P2002')) {
      return {
        ok: false,
        message: getCategoryUniqueConstraintMessage(error),
        statusCode: 409,
        category: null,
      };
    }

    return {
      ok: false,
      message: 'Category could not be created',
      statusCode: 500,
      category: null,
    };
  }
};
