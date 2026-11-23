import Image from 'next/image';
import { MASCOTS } from '@/lib/mascots';
import styles from './StoryHero.module.css';

interface HeroContent {
  eyebrow: string;
  title: string;
  accent: string;
  quote: string;
  subtitle: string;
}

/**
 * Where each maker's polaroid sits, scattered over the headline. `mTop` is the
 * phone position: on a narrow screen the mid-height ones land straight on the
 * headline, so there they move out to the top and bottom edges instead. Both
 * are passed as custom properties, because an inline `top` cannot be
 * overridden by a media query.
 */
const LAYOUT: {
  top: string;
  mTop: string;
  left?: string;
  right?: string;
  rotate: number;
  size: 'lg' | 'md' | 'sm';
}[] = [
  { top: '8%', mTop: '2%', left: '3%', rotate: -9, size: 'lg' },
  { top: '5%', mTop: '1%', right: '5%', rotate: 7, size: 'md' },
  { top: '46%', mTop: '70%', left: '0.5%', rotate: 6, size: 'md' },
  { top: '50%', mTop: '73%', right: '1%', rotate: -7, size: 'lg' },
  { top: '76%', mTop: '76%', left: '15%', rotate: -5, size: 'sm' },
  { top: '72%', mTop: '72%', right: '18%', rotate: 8, size: 'sm' },
];

/**
 * The top of the Our Story page: a bold maroon headline with every maker's
 * polaroid scattered across it, tabloid-style — like the reference's
 * "Inquiring minds want to know" opener.
 */
export default function StoryHero({ hero }: { hero: HeroContent }) {
  return (
    <section className={styles.hero} data-nav="light">
      <div className={styles.headline} aria-hidden>
        <span>{hero.title}</span>
        <span>{hero.accent}</span>
      </div>

      <div className={styles.polaroids} aria-hidden>
        {MASCOTS.map((m, i) => {
          const spot = LAYOUT[i % LAYOUT.length];
          return (
            <span
              key={m.id}
              className={`${styles.polaroid} ${styles[spot.size]} ${spot.size === 'sm' ? styles.hideOnMobile : ''}`}
              style={
                {
                  ['--p-top']: spot.top,
                  ['--p-top-m']: spot.mTop,
                  left: spot.left,
                  right: spot.right,
                  rotate: `${spot.rotate}deg`,
                } as React.CSSProperties
              }
            >
              <Image
                src={`/mascots/${m.id}.png`}
                alt=""
                width={260}
                height={340}
                sizes="(max-width: 720px) 28vw, 160px"
                priority={i === 0}
                className={styles.polaroidImg}
              />
              <span className={styles.polaroidTag} style={{ background: m.palette.base }}>
                {m.craft}
              </span>
            </span>
          );
        })}
      </div>

      <div className={styles.inner}>
        <p className={styles.eyebrow}>{hero.eyebrow}</p>
        {hero.quote && <p className={styles.quote}>&ldquo;{hero.quote}&rdquo;</p>}
        <p className={styles.sub}>{hero.subtitle}</p>
      </div>
    </section>
  );
}
