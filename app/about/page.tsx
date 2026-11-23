import type { Metadata } from 'next';
import StoryHero from '@/components/story/StoryHero';
import { StoryInterview, StoryTicker, StoryValues, StoryCollections, StoryCta } from '@/components/story/StorySections';
import { getContent } from '@/lib/siteContent';

export const metadata: Metadata = {
  title: 'Our Story — About Sparsh Divine Art Studio',
  description:
    'Learn about Sparsh Divine Art Studio — a handmade brand born from a passion for artisan crafts, candles, resin art, and jewellery. Made with love in India.',
};

export default async function AboutPage() {
  const { hero, story, marquee, values, collections, cta } = await getContent('about');

  return (
    <>
      <StoryHero hero={hero} />
      <StoryInterview story={story} />
      <StoryTicker words={marquee.words} />
      <StoryValues values={values} />
      <StoryCollections collections={collections} />
      <StoryCta cta={cta} />
    </>
  );
}
