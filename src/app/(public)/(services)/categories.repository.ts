import type { Prisma } from '@/generated/prisma/client';
import type { PublicCategory } from '@/shared/interfaces/category.interface';
import { prisma } from '@/lib/prisma';

const publicCategorySelect = {
  id: true,
  name: true,
  slug: true,
  aliases: true,
  icon: true,
} satisfies Prisma.CategorySelect;

export const findPublicCategories = async (): Promise<PublicCategory[]> =>
  prisma.category.findMany({
    select: publicCategorySelect,
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });
