import type { FeatureHighlight } from '@/components/world/WorldFeature';

/** The product fields the highlights are built from. */
export interface HighlightSource {
  shortDesc: string;
  customizable: boolean;
  variants: unknown;
  tags: string[];
}

/** How each kind of variant reads when there are several to choose from. */
const VARIANT_COPY: Record<string, { label: (n: number) => string; body: string; emoji: string }> = {
  scent: {
    label: (n) => `${n} scents`,
    body: 'Pick the one that suits the room, or the person. Each is blended with real essential oils, never synthetics.',
    emoji: '🌸',
  },
  size: {
    label: (n) => `${n} sizes`,
    body: 'From a small one for a bedside table to a large one that holds a whole room. Burn time grows with it.',
    emoji: '📏',
  },
  color: {
    label: (n) => `${n} colours`,
    body: 'Matched to your shelf, your wedding, or the wrapping paper. Tell us the shade and we will mix to it.',
    emoji: '🎨',
  },
};

/**
 * Turns what we actually know about a product into a short run of highlights
 * for the featured panel — never invented, always from its own record.
 */
export function highlightsFor(product: HighlightSource): FeatureHighlight[] {
  const out: FeatureHighlight[] = [];

  if (product.shortDesc) {
    out.push({
      title: 'Made this way',
      body: product.shortDesc,
      emoji: '✦',
    });
  }

  const variants = (product.variants ?? {}) as Record<string, unknown>;
  for (const [key, copy] of Object.entries(VARIANT_COPY)) {
    const options = variants[key];
    if (Array.isArray(options) && options.length > 1) {
      out.push({ title: copy.label(options.length), body: copy.body, emoji: copy.emoji });
    }
  }

  if (product.customizable) {
    out.push({
      title: 'Yours to change',
      body: 'Scent, colour, size, the words on the label, the day it arrives — say the word and we make that one instead.',
      emoji: '✍️',
    });
  }

  if (product.tags?.includes('bestseller')) {
    out.push({
      title: 'Most ordered',
      body: 'The one that leaves the studio more than anything else. If you are not sure where to start, start here.',
      emoji: '⭐',
    });
  }

  return out.slice(0, 4);
}
