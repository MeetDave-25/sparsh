import { prisma } from './prisma';

/** Turns a display name into a URL/db-safe slug. */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

/** The full Category -> Subcategory -> ProductType tree, in display order. */
export function getCategoryTree() {
  return prisma.category.findMany({
    orderBy: { order: 'asc' },
    include: {
      subcategories: {
        orderBy: { order: 'asc' },
        include: { productTypes: { orderBy: { order: 'asc' } } },
      },
    },
  });
}

export type CategoryTree = Awaited<ReturnType<typeof getCategoryTree>>;
