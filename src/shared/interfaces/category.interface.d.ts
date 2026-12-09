import type { LucideIcon } from 'lucide-react';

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
 * Presentation-only category used by the public pages, which still read from
 * `src/shared/data/categories.ts` and render a Lucide component directly.
 */
export interface StaticCategory
  extends Pick<Category, 'id' | 'name' | 'slug' | 'aliases'> {
  icon: LucideIcon;
}
