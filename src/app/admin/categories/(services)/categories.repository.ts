import type { Prisma } from '@/generated/prisma/client';
import type { Category } from '@/shared/interfaces/category.interface';
import { prisma } from '@/lib/prisma';

export const CATEGORIES_PER_PAGE = 12;

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  aliases: true,
  icon: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CategorySelect;

type SelectedCategory = Prisma.CategoryGetPayload<{
  select: typeof categorySelect;
}>;

type SelectedCategoryAliases = Readonly<{
  id: string;
  name: string;
  aliases: string[];
}>;

const toCategory = (category: SelectedCategory): Category => ({
  ...category,
  aliases: [...category.aliases],
});

const normalizeName = (name: string): string => name.trim();

const normalizeSlug = (slug: string): string => slug.trim().toLowerCase();

const normalizeAliases = (aliases: string[]): string[] => {
  const seen = new Set<string>();

  return aliases.reduce<string[]>((normalized, alias) => {
    const value = alias.trim().toLowerCase();

    if (!value || seen.has(value)) return normalized;

    seen.add(value);
    normalized.push(value);

    return normalized;
  }, []);
};

const normalizeIcon = (icon: string): string => icon.trim();

export type CategoriesQuery = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number | 'all';
}>;

export type CategoriesPageResult = Readonly<{
  categories: Category[];
  currentPage: number;
  totalPages: number;
  total: number;
}>;

export const findCategories = async ({
  searchTerm = '',
  page = 1,
  take = CATEGORIES_PER_PAGE,
}: CategoriesQuery = {}): Promise<CategoriesPageResult> => {
  const term = searchTerm.trim();
  const termLower = term.toLowerCase();

  const where: Prisma.CategoryWhereInput = term
    ? {
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
          { slug: { contains: termLower, mode: 'insensitive' } },
          { aliases: { has: termLower } },
        ],
      }
    : {};

  let total = 0;
  let totalPages = 1;
  let currentPage = 1;

  if (take !== 'all') {
    total = await prisma.category.count({ where });

    totalPages = Math.max(1, Math.ceil(total / take));
    currentPage = Math.min(Math.max(page, 1), totalPages);
  }

  const categories = await prisma.category.findMany({
    where,
    select: categorySelect,
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    ...(take === 'all' ? {} : { skip: (currentPage - 1) * take, take }),
  });

  if (take === 'all') {
    total = categories.length;
  }

  return {
    categories: categories.map(toCategory),
    currentPage,
    totalPages,
    total,
  };
};

export const findCategoryById = async (id: string): Promise<Category | null> => {
  const category = await prisma.category.findUnique({
    where: { id },
    select: categorySelect,
  });

  return category ? toCategory(category) : null;
};

export type ReorderCategoriesInput = Readonly<{
  orderedIds: string[];
  offset?: number;
}>;

export type ReorderCategoriesResult = Readonly<{
  ok: boolean;
  reason?: 'mismatch';
  changedIds: string[];
}>;

export const reorderCategories = async ({
  orderedIds,
  offset = 0,
}: ReorderCategoriesInput): Promise<ReorderCategoriesResult> => {
  const categories = await prisma.category.findMany({
    select: { id: true, sortOrder: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });

  const end = offset + orderedIds.length;

  if (offset < 0 || end > categories.length) {
    return { ok: false, reason: 'mismatch', changedIds: [] };
  }

  const pageSlice = categories.slice(offset, end);
  const currentIds = new Set(pageSlice.map((category) => category.id));

  if (
    currentIds.size !== orderedIds.length ||
    orderedIds.some((id) => !currentIds.has(id))
  ) {
    return { ok: false, reason: 'mismatch', changedIds: [] };
  }

  const nextIds = categories.map((category) => category.id);

  nextIds.splice(offset, orderedIds.length, ...orderedIds);

  const currentOrder = new Map(
    categories.map((category) => [category.id, category.sortOrder]),
  );

  const updates = nextIds
    .map((id, index) => ({ id, sortOrder: index + 1 }))
    .filter(({ id, sortOrder }) => currentOrder.get(id) !== sortOrder);

  if (updates.length > 0) {
    await prisma.$transaction(
      updates.map(({ id, sortOrder }) =>
        prisma.category.update({
          where: { id },
          data: { sortOrder },
        }),
      ),
    );
  }

  return {
    ok: true,
    changedIds: updates.map(({ id }) => id),
  };
};

export const nameExists = async (
  name: string,
  excludeId?: string,
): Promise<boolean> => {
  const category = await prisma.category.findFirst({
    where: {
      name: { equals: normalizeName(name), mode: 'insensitive' },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  return category !== null;
};

export const slugExists = async (
  slug: string,
  excludeId?: string,
): Promise<boolean> => {
  const category = await prisma.category.findFirst({
    where: {
      slug: { equals: normalizeSlug(slug) },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  return category !== null;
};

export const aliasesInUse = async (
  aliases: string[],
  excludeId?: string,
): Promise<SelectedCategoryAliases[]> => {
  const normalizedAliases = normalizeAliases(aliases);

  if (normalizedAliases.length === 0) return [];

  const categories = await prisma.category.findMany({
    where: {
      aliases: { hasSome: normalizedAliases },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true, name: true, aliases: true },
  });

  return categories.map((category) => ({
    ...category,
    aliases: [...category.aliases],
  }));
};

export const getNextSortOrder = async (): Promise<number> => {
  const { _max } = await prisma.category.aggregate({
    _max: { sortOrder: true },
  });

  return (_max.sortOrder ?? 0) + 1;
};

export type CreateCategoryRecord = Readonly<{
  name: string;
  slug: string;
  aliases: string[];
  icon: string;
  sortOrder: number;
}>;

export type UpdateCategoryRecord = Partial<CreateCategoryRecord>;

export const insertCategory = async (
  data: CreateCategoryRecord,
): Promise<Category> => {
  const category = await prisma.category.create({
    data: {
      name: normalizeName(data.name),
      slug: normalizeSlug(data.slug),
      aliases: normalizeAliases(data.aliases),
      icon: normalizeIcon(data.icon),
      sortOrder: data.sortOrder,
    },
    select: categorySelect,
  });

  return toCategory(category);
};

export const updateCategoryRecord = async (
  id: string,
  data: UpdateCategoryRecord,
): Promise<Category | null> => {
  const existing = await prisma.category.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) return null;

  const category = await prisma.category.update({
    where: { id },
    data: {
      ...data,
      ...(data.name !== undefined ? { name: normalizeName(data.name) } : {}),
      ...(data.slug !== undefined ? { slug: normalizeSlug(data.slug) } : {}),
      ...(data.aliases !== undefined
        ? { aliases: normalizeAliases(data.aliases) }
        : {}),
      ...(data.icon !== undefined ? { icon: normalizeIcon(data.icon) } : {}),
    },
    select: categorySelect,
  });

  return toCategory(category);
};

export const removeCategory = async (id: string): Promise<boolean> => {
  const { count } = await prisma.category.deleteMany({ where: { id } });

  return count > 0;
};

export const countCategoryDishes = async (
  categoryId: string,
): Promise<number> => prisma.dish.count({ where: { categoryId } });
