import { reorderCategories } from './categories.repository';

export type ReorderCategoriesApiInput = Readonly<{
  orderedIds: string[];
  offset: number;
}>;

export type ReorderCategoriesApiResult = Promise<{
  ok: boolean;
  message: string;
  statusCode?: number;
  changedIds: string[];
}>;

export const reorderCategoriesApi = async ({
  orderedIds,
  offset,
}: ReorderCategoriesApiInput): ReorderCategoriesApiResult => {
  try {
    const result = await reorderCategories({ orderedIds, offset });

    if (!result.ok) {
      return {
        ok: false,
        message: 'The category list is out of date. Refresh and try again.',
        statusCode: 400,
        changedIds: [],
      };
    }

    return {
      ok: true,
      statusCode: 200,
      message: 'Categories reordered successfully',
      changedIds: result.changedIds,
    };
  } catch {
    return {
      ok: false,
      message: 'Categories could not be reordered',
      statusCode: 500,
      changedIds: [],
    };
  }
};
