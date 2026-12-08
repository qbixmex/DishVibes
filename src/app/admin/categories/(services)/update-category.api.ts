import type { Category } from '@/shared/interfaces/category.interface';
import { isPrismaErrorCode } from '@/lib/prisma-errors';
import { getCategoryUniqueConstraintMessage } from './category-errors';
import {
  aliasesInUse,
  findCategoryById,
  nameExists,
  slugExists,
  updateCategoryRecord,
} from './categories.repository';

export type UpdateCategoryApiInput = Partial<{
  name: string;
  slug: string;
  aliases: string[];
  icon: string;
  sortOrder: number;
}>;

export type UpdateCategoryApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  category: Category | null;
}>;

const categoryNotFound = (): Awaited<UpdateCategoryApiResult> => ({
  ok: false,
  message: 'Category not found',
  statusCode: 404,
  category: null,
});

export const updateCategoryApi = async (
  categoryId: string,
  data: UpdateCategoryApiInput,
): UpdateCategoryApiResult => {
  try {
    const current = await findCategoryById(categoryId);

    if (!current) return categoryNotFound();

    if (data.name && (await nameExists(data.name, categoryId))) {
      return {
        ok: false,
        message: 'A category with this name already exists',
        statusCode: 409,
        category: null,
      };
    }

    if (data.slug && (await slugExists(data.slug, categoryId))) {
      return {
        ok: false,
        message: 'A category with this slug already exists',
        statusCode: 409,
        category: null,
      };
    }

    if (data.aliases && data.aliases.length > 0) {
      const conflicts = await aliasesInUse(data.aliases, categoryId);

      if (conflicts.length > 0) {
        const names = [...new Set(conflicts.map((category) => category.name))];

        return {
          ok: false,
          message: `Some aliases are already used by other categories: ${names.join(', ')}`,
          statusCode: 409,
          category: null,
        };
      }
    }

    const category = await updateCategoryRecord(categoryId, data);

    if (!category) return categoryNotFound();

    return {
      ok: true,
      statusCode: 200,
      message: 'Category updated successfully',
      category,
    };
  } catch (error) {
    if (isPrismaErrorCode(error, 'P2025')) return categoryNotFound();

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
      message: 'Category could not be updated',
      statusCode: 500,
      category: null,
    };
  }
};
