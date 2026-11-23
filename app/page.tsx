import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { MASCOTS } from '@/lib/mascots';
import { getContent, getHomeContent } from '@/lib/siteContent';
import LandingHero from '@/components/hall/LandingHero';
import MascotHall from '@/components/hall/MascotHall';
import CraftScroll, { type CraftSection } from '@/components/hall/CraftScroll';
import {
  JournalTeaser,
  Ticker,
  Voices,
  WhyHandmade,
} from '@/components/hall/LandingSections';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Sparsh Divine Art Studio — Handmade Candles, Resin, Clay & More',
  description:
    'Six makers, six crafts: hand-poured candles, resin art, clay, concrete, pipe cleaner art and bespoke design. Meet them and step into their world.',
};

/** Up to three pieces per maker, plus a few photos to float around the hero. */
async function shopContent() {
  let rows: { id: string; name: string; priceRange: string; images: string[]; category: string }[] = [];
  try {
    rows = await prisma.product.findMany({
      select: { id: true, name: true, priceRange: true, images: true, category: true },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });
  } catch (error) {
    // The landing page still works as an introduction without the shop.
    console.error('Failed to load products for the landing page', error);
  }

  const sections: CraftSection[] = MASCOTS.map((m) => ({
    id: m.id,
    products: rows
      .filter((r) => m.categories.includes(r.category.trim().toLowerCase()))
      .slice(0, 3)
      .map(({ id, name, priceRange, images }) => ({ id, name, priceRange, images })),
  }));

  const floaters = rows
    .map((r) => r.images[0])
    .filter((src): src is string => Boolean(src))
    .slice(0, 8);

  return { sections, floaters };
}

export default async function HomePage() {
  const [{ sections, floaters }, home, journal] = await Promise.all([
    shopContent(),
    getHomeContent(),
    getContent('journal'),
  ]);

  return (
    <>
      <LandingHero floaters={floaters} />
      <Ticker />
      <div id="makers">
        <MascotHall />
      </div>
      <CraftScroll sections={sections} />
      <WhyHandmade />
      <Voices
        eyebrow={home.testimonials.eyebrow}
        heading={home.testimonials.heading}
        items={home.testimonials.items}
      />
      <JournalTeaser posts={journal.posts.items} />
    </>
  );
}
