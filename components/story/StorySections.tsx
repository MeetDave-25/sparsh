'use client';

import { useEffect, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MASCOTS } from '@/lib/mascots';
import styles from './StorySections.module.css';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Bold studio colours the cards cycle through, same family used elsewhere on the site. */
const CARD_COLORS = ['#D9622B', '#C94F6B', '#2F8F6B', '#6E4FA3', '#C9432F', '#2B8FA0'];

function cardEntrance(index: number, reduce: boolean | null) {
  if (reduce) return {};
  return {
    initial: { opacity: 0, y: 34, filter: 'blur(8px)' },
    whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
    viewport: { once: true, amount: 0.25 },
    transition: { duration: 0.65, delay: (index % 4) * 0.07, ease: EASE },
  };
}

/**
 * A card whose highlight follows the pointer: the move handler writes the
 * cursor position into --mx/--my, and the CSS paints both a soft surface
 * glow and a brighter hairline on the border from those two numbers.
 */
function SpotlightCard({ children, color }: { children: ReactNode; color: string }) {
  const track = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <div
      className={styles.card}
      style={{ ['--card-color' as string]: color } as CSSProperties}
      onPointerMove={track}
    >
      <span className={styles.cardGlow} aria-hidden />
      <span className={styles.cardGrain} aria-hidden />
      <div className={styles.cardBody}>{children}</div>
    </div>
  );
}

interface StoryContent {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
}

/**
 * "How it started", told by the makers themselves: the copy sits still on
 * the left, while a polaroid of whoever's turn it is — and their own line
 * about their craft — cycles on the right. Like the reference's interview
 * carousel, but it's our own six makers talking.
 */
export function StoryInterview({ story }: { story: StoryContent }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % MASCOTS.length), 4200);
    return () => window.clearInterval(id);
  }, [reduce]);

  const mascot = MASCOTS[active];

  return (
    <section className={styles.interviewSection} data-nav="light">
      <div className={styles.interview}>
        <div className={styles.interviewCopy}>
          <p className={styles.eyebrow}>{story.eyebrow}</p>
          <h2 className={styles.interviewHeading}>{story.heading}</h2>
          {story.paragraphs.map((p, i) => (
            <p key={i} className={styles.interviewPara}>
              {p}
            </p>
          ))}
        </div>

        <div className={styles.interviewStage}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={mascot.id}
              className={styles.interviewPhoto}
              initial={reduce ? false : { opacity: 0, y: 46, rotate: -5, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, rotate: -3, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: -34, rotate: 5, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 170, damping: 22 }}
            >
              <Image
                src={`/mascots/${mascot.id}.png`}
                alt={mascot.name}
                width={420}
                height={520}
                sizes="(max-width: 900px) 60vw, 300px"
                className={styles.interviewImg}
              />
              <span className={styles.interviewTag} style={{ background: mascot.palette.base }}>
                {mascot.craft}
              </span>
            </motion.div>
          </AnimatePresence>

          <div className={styles.interviewBubbleWrap}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={mascot.id}
                className={styles.interviewBubble}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                &ldquo;{mascot.headline}&rdquo;
                <span className={styles.interviewWho}>— {mascot.name}, {mascot.species}</span>
              </motion.p>
            </AnimatePresence>
          </div>

          <div className={styles.interviewDots}>
            {MASCOTS.map((m, i) => (
              <button
                key={m.id}
                type="button"
                className={`${styles.dot} ${i === active ? styles.dotActive : ''}`}
                style={{ ['--dot-color' as string]: m.palette.base }}
                onClick={() => setActive(i)}
                aria-label={`Show ${m.name}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The scrolling strip of words, same mechanic as the homepage ticker. */
export function StoryTicker({ words }: { words: string[] }) {
  if (words.length === 0) return null;
  const row = [...words, ...words];

  return (
    <div className={styles.ticker} data-nav="dark" aria-label="What we stand for">
      <div className={styles.tickerTrack}>
        {row.map((w, i) => (
          <span key={`${w}-${i}`} className={styles.tickerItem} aria-hidden={i >= words.length}>
            {w}
            <i className={styles.tickerDot} aria-hidden>
              ✦
            </i>
          </span>
        ))}
      </div>
    </div>
  );
}

interface ValuesContent {
  eyebrow: string;
  heading: string;
  items: { emoji: string; title: string; desc: string }[];
}

/** The brand's values as a grid of tilting, colour-coded cards — each one
 * leans toward the pointer with a soft glare, and arrives on scroll from a
 * different direction so the grid never reads as one flat fade-up. */
export function StoryValues({ values }: { values: ValuesContent }) {
  const reduce = useReducedMotion();
  if (values.items.length === 0) return null;

  return (
    <section className={styles.values} data-nav="light">
      <div className={styles.valuesHead}>
        <p className={styles.eyebrow}>{values.eyebrow}</p>
        <h2 className={styles.sectionHeading}>{values.heading}</h2>
      </div>

      <ul className={`${styles.cardGrid} ${styles.gridHalves}`}>
        {values.items.map((v, i) => (
          <motion.li key={v.title} className={styles.cardItem} {...cardEntrance(i, reduce)}>
            <SpotlightCard color={CARD_COLORS[i % CARD_COLORS.length]}>
              <span className={styles.cardIcon} aria-hidden>
                {v.emoji}
              </span>
              <h3 className={styles.cardTitle}>{v.title}</h3>
              <p className={styles.cardDesc}>{v.desc}</p>
            </SpotlightCard>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

interface CollectionsContent {
  eyebrow: string;
  heading: string;
  items: { emoji: string; name: string; detail: string }[];
}

/** Everything the studio makes, as the same tilting card grid as the values
 * above — a numbered badge replaces the old list's digit column. */
export function StoryCollections({ collections }: { collections: CollectionsContent }) {
  const reduce = useReducedMotion();
  if (collections.items.length === 0) return null;

  return (
    <section className={styles.collections} data-nav="light">
      <div className={styles.valuesHead}>
        <p className={styles.eyebrow}>{collections.eyebrow}</p>
        <h2 className={styles.sectionHeading}>{collections.heading}</h2>
      </div>

      {/* The first tile runs double-width, so five items still tile a 3-column grid cleanly. */}
      <ol className={`${styles.cardGrid} ${styles.gridThirds}`}>
        {collections.items.map((c, i) => (
          <motion.li
            key={c.name}
            className={`${styles.cardItem} ${i === 0 ? styles.cardItemWide : ''}`}
            {...cardEntrance(i, reduce)}
          >
            <SpotlightCard color={CARD_COLORS[(i + 2) % CARD_COLORS.length]}>
              <span className={styles.cardNum} aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className={styles.cardIcon} aria-hidden>
                {c.emoji}
              </span>
              <h3 className={styles.cardTitle}>{c.name}</h3>
              <p className={styles.cardDesc}>{c.detail}</p>
            </SpotlightCard>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

interface CtaContent {
  heading: string;
  tagline: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}

/** The closing call to action, bold and saturated like the rest of the page. */
export function StoryCta({ cta }: { cta: CtaContent }) {
  return (
    <section className={styles.cta} data-nav="dark">
      <h2 className={styles.ctaHeading}>{cta.heading}</h2>
      {cta.tagline && <p className={styles.ctaTagline}>{cta.tagline}</p>}
      <div className={styles.ctaBtns}>
        {cta.primaryLabel && (
          <Link href={cta.primaryHref || '/products'} className={styles.ctaPrimary}>
            {cta.primaryLabel}
          </Link>
        )}
        {cta.secondaryLabel && (
          <Link href={cta.secondaryHref || '/customize'} className={styles.ctaSecondary}>
            {cta.secondaryLabel}
          </Link>
        )}
      </div>
    </section>
  );
}
