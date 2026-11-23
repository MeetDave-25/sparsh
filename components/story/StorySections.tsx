'use client';

import { useEffect, useState, type CSSProperties } from 'react';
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
/** Decorative shapes packed around the named ones, so the cluster reads as a
 * pile of painted blobs rather than a tidy grid. */
const FILLERS = [
  { c: 2, w: 5.5, h: 3.4, r: '999px', rot: -8 },
  { c: 0, w: 3.2, h: 3.2, r: '999px', rot: 0 },
  { c: 4, w: 7, h: 2.6, r: '999px', rot: 6 },
  { c: 1, w: 4, h: 4, r: '1.6rem', rot: -12 },
  { c: 5, w: 6, h: 3, r: '999px', rot: 9 },
  { c: 3, w: 3.6, h: 3.6, r: '999px', rot: 0 },
];

/**
 * The values as a cluster of overlapping painted blobs — the shape language
 * from the studio's reference, not a row of cards. The full wording stays
 * underneath so nothing real is lost to a shape.
 */
export function StoryValues({ values }: { values: ValuesContent }) {
  const reduce = useReducedMotion();
  if (values.items.length === 0) return null;

  return (
    <section className={styles.values} data-nav="light">
      <div className={styles.valuesHead}>
        <p className={styles.eyebrow}>{values.eyebrow}</p>
        <h2 className={styles.sectionHeading}>{values.heading}</h2>
      </div>

      <div className={styles.blobField}>
        {values.items.map((v, i) => (
          <motion.span
            key={v.title}
            className={`${styles.blob} ${styles[`blob${i % 4}`]}`}
            style={{ ['--blob' as string]: CARD_COLORS[i % CARD_COLORS.length] }}
            initial={reduce ? false : { scale: 0.6, opacity: 0, rotate: -14 }}
            whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ type: 'spring', stiffness: 180, damping: 18, delay: i * 0.07 }}
          >
            <i aria-hidden>{v.emoji}</i>
            {v.title}
          </motion.span>
        ))}

        {FILLERS.map((f, i) => (
          <span
            key={`f${i}`}
            className={styles.filler}
            aria-hidden
            style={
              {
                ['--blob' as string]: CARD_COLORS[f.c],
                width: `${f.w}rem`,
                height: `${f.h}rem`,
                borderRadius: f.r,
                rotate: `${f.rot}deg`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <dl className={styles.valueNotes}>
        {values.items.map((v, i) => (
          <div key={v.title} className={styles.valueNote} style={{ ['--blob' as string]: CARD_COLORS[i % CARD_COLORS.length] }}>
            <dt>{v.title}</dt>
            <dd>{v.desc}</dd>
          </div>
        ))}
      </dl>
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

      {/* Editorial rows, not boxes: a huge numeral, the craft set large, and a
          rule between. White cards with soft shadows read as a stock template. */}
      <ol className={styles.craftList}>
        {collections.items.map((c, i) => (
          <motion.li
            key={c.name}
            className={styles.craftRow}
            style={{ ['--blob' as string]: CARD_COLORS[(i + 2) % CARD_COLORS.length] }}
            {...cardEntrance(i, reduce)}
          >
            <span className={styles.craftNum} aria-hidden>
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className={styles.craftBody}>
              <h3 className={styles.craftName}>
                <span className={styles.craftMark} aria-hidden>{c.emoji}</span>
                {c.name}
              </h3>
              <p className={styles.craftDetail}>{c.detail}</p>
            </div>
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
