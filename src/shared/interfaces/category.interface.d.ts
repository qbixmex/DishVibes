export interface Category {
  id: string;
  name: string;
  slug: string;
  aliases: string[];
  icon: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Category used by the public pages. It is a serializable projection of the
 * database row: `icon` is the persisted icon name and the UI resolves it
 * through `<CategoryIcon />`.
 */
export type PublicCategory = Pick<
  Category,
  'id' | 'name' | 'slug' | 'aliases' | 'icon'
>;
