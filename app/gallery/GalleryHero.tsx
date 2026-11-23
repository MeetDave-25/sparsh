import Image from 'next/image';
import { isRemoteImage } from '@/lib/homeContent';
import styles from './gallery.module.css';

interface HeroContent {
  eyebrow: string;
  title: string;
  accent?: string;
  subtitle?: string;
}

/**
 * The gallery's own bold opener — a dark museum-wall backdrop with Coily's
 * magenta as the one accent, distinct from the Our Story page's blush/
 * maroon identity — with a few real photos peeking in instead of mascots,
 * since this page's job is to show off the actual work.
 */
export default function GalleryHero({ hero, previews }: { hero: HeroContent; previews: string[] }) {
  return (
    <section className={styles.hero} data-nav="light">
      <div className={styles.heroPreviews} aria-hidden>
        {previews.slice(0, 3).map((src, i) => (
          <span key={src} className={`${styles.heroPolaroid} ${styles[`heroSpot${i}`]}`}>
            <Image src={src} alt="" fill sizes="160px" unoptimized={isRemoteImage(src)} className={styles.heroPolaroidImg} />
          </span>
        ))}
      </div>

      <div className={styles.heroInner}>
        <p className={styles.heroEyebrow}>{hero.eyebrow}</p>
        <h1 className={styles.heroTitle}>
          {hero.title}
          {hero.accent && <span className={styles.heroAccent}>{hero.accent}</span>}
        </h1>
        {hero.subtitle && <p className={styles.heroSubtitle}>{hero.subtitle}</p>}
      </div>
    </section>
  );
}
