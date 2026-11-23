import {
  Amphora,
  Brush,
  Flame,
  Flower2,
  Gem,
  Gift,
  HandHeart,
  Leaf,
  type LucideIcon,
  Mail,
  NotebookPen,
  Package,
  Rainbow,
  Shapes,
  Sparkles,
  Sun,
} from 'lucide-react';

/**
 * One glyph set for the whole site. Emoji rendered differently on every
 * platform — the Indian flag came out as the letters "IN" on Windows — and
 * mixing them with line icons made each section look like it came from a
 * different template.
 */

/** The craft a product category belongs to. */
export const CATEGORY_ICON: Record<string, LucideIcon> = {
  candles: Flame,
  resin: Flower2,
  jewelry: Gem,
  hampers: Gift,
  clay: Amphora,
  crafts: Mail,
  concrete: Shapes,
  custom: Brush,
  stationery: NotebookPen,
  'pipe-cleaner': Rainbow,
};

export function categoryIcon(id: string): LucideIcon {
  return CATEGORY_ICON[id.trim().toLowerCase()] ?? Sparkles;
}

/**
 * Values are admin-editable free text, so they are matched on a keyword
 * rather than an exact title — renaming one in the admin keeps its glyph.
 */
const VALUE_KEYWORDS: [RegExp, LucideIcon][] = [
  [/natural|pure|material|eco|safe/i, Leaf],
  [/love|heart|care|hand/i, HandHeart],
  [/unique|yours|custom|one-of|personal/i, Sparkles],
  [/india|local|tradition|artisan|heritage/i, Sun],
  [/pack|gift|deliver|ship/i, Package],
];

export function valueIcon(title: string, fallbackIndex = 0): LucideIcon {
  const hit = VALUE_KEYWORDS.find(([re]) => re.test(title));
  if (hit) return hit[1];
  const spares = [Leaf, HandHeart, Sparkles, Sun, Package];
  return spares[fallbackIndex % spares.length];
}
