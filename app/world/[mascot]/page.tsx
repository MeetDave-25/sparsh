import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getMascot, paletteStyle } from '@/lib/mascots';
import WorldHero from '@/components/world/WorldHero';
import WorldFeature, { type FeaturedProduct } from '@/components/world/WorldFeature';
import { highlightsFor } from '@/lib/featureHighlights';
import {
  WorldCollection,
  WorldInvite,
  WorldSiblings,
  WorldStory,
  type WorldProduct,
} from '@/components/world/WorldSections';
import styles from '@/components/world/World.module.css';

export const revalidate = 0;

interface Props {
  params: Promise<{ mascot: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const mascot = getMascot((await params).mascot);
  if (!mascot) return { title: 'Not Found' };

  return {
    title: `${mascot.name} — ${mascot.craft}`,
    description: mascot.intro,
    openGraph: {
      title: `${mascot.name} — ${mascot.craft} | Sparsh Divine Art Studio`,
      description: mascot.tagline,
      images: [`/mascots/${mascot.id}.png`],
    },
  };
}

/** The whole run for this craft, plus the first one worked up as the feature. */
async function worldProducts(categories: string[]): Promise<{
  products: WorldProduct[];
  feature: FeaturedProduct | null;
}> {
  try {
    const rows = await prisma.product.findMany({
      where: { category: { in: categories } },
      select: {
        id: true,
        name: true,
        shortDesc: true,
        description: true,
        priceRange: true,
        images: true,
        customizable: true,
        variants: true,
        tags: true,
      },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });

    const products = rows.map(({ id, name, shortDesc, priceRange, images }) => ({
      id,
      name,
      shortDesc,
      priceRange,
      images,
    }));

    const lead = rows[0];
    const feature = lead
      ? {
          id: lead.id,
          name: lead.name,
          description: lead.description,
          priceRange: lead.priceRange,
          images: lead.images,
          highlights: highlightsFor(lead),
        }
      : null;

    return { products, feature };
  } catch (error) {
    // A world with an unreachable database still works as a custom-order page.
    console.error('Failed to load products for world', error);
    return { products: [], feature: null };
  }
}

export default async function WorldPage({ params }: Props) {
  const mascot = getMascot((await params).mascot);
  if (!mascot) notFound();

  const { products, feature } = await worldProducts(mascot.categories);

  return (
    <div className={styles.world} style={paletteStyle(mascot) as CSSProperties}>
      <WorldHero mascot={mascot} />
      <WorldStory mascot={mascot} />
      {feature && <WorldFeature product={feature} />}
      <WorldCollection mascot={mascot} products={products} />
      <WorldInvite mascot={mascot} />
      <WorldSiblings mascot={mascot} />
    </div>
  );
}
