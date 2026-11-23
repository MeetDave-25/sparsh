'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Flame, HandHeart, Leaf, PackageCheck, Quote, Sparkles, Star } from 'lucide-react';
import { isRemoteImage } from '@/lib/homeContent';
import { getMascot } from '@/lib/mascots';
import styles from './LandingSections.module.css';

const EASE = [0.22, 1, 0.36, 1] as const;

/** A different entrance for each item, so nothing in a row arrives the same way. */
const ENTRANCES: Record<string, number>[] = [
  { x: -90, rotate: -9 },
  { y: 90, scale: 0.82 },
  { x: 90, rotate: 9 },
  { scale: 0.55, rotate: 12 },
  { y: -80, rotate: -10 },
  { x: 70, y: 60, rotate: 10 },
];

/** Hook-free entrance props for the given index, honouring reduced motion. */
function useEntrance(reduce: boolean | null) {
  return (index: number, delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, ...ENTRANCES[index % ENTRANCES.length] },
          whileInView: { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 },
          viewport: { once: true, amount: 0.35 },
          transition: { duration: 0.8, delay, ease: EASE },
        };
}

/** The band of promises that slides past, under the hero. */
const PROMISES = [
  'Hand-poured, never machine-made',
  '100% natural soy wax',
  'Real flowers set in resin',
  'No two pieces alike',
  'Made to order',
  'Shipped across India',
];

export function Ticker() {
  const row = [...PROMISES, ...PROMISES];

  return (
    <div className={styles.ticker} data-nav="dark" aria-label="What we promise">
      <div className={styles.tickerTrack}>
        {row.map((p, i) => (
          <span key={`${p}-${i}`} className={styles.tickerItem} aria-hidden={i >= PROMISES.length}>
            {p}
            <i className={styles.tickerDot} aria-hidden>
              ✦
            </i>
          </span>
        ))}
      </div>
    </div>
  );
}

// Each reason borrows a different maker's colour, so the list reads as the
// whole studio talking rather than one flat brand tone.
const FACTS = [
  {
    icon: HandHeart,
    title: 'Made by a person',
    body: 'Every piece is poured, pinched, cast or twisted by one of six makers. No factory, no moulds run by machine, no shortcuts.',
    mascot: 'sparky',
  },
  {
    icon: Leaf,
    title: 'Materials we would use at home',
    body: 'Natural soy wax, real essential oils, dried flowers picked for colour, food-safe resin and fine-grain cement. Nothing we would not keep ourselves.',
    mascot: 'pebble',
  },
  {
    icon: Sparkles,
    title: 'Yours, down to the label',
    body: 'Scent, colour, size, the words on the label, the day it arrives — tell us and we will make that one instead.',
    mascot: 'coily',
  },
  {
    icon: PackageCheck,
    title: 'Packed like a gift',
    body: 'Wrapped, padded and sent with a handwritten note, because most of what leaves here is going straight to somebody else.',
    mascot: 'olly',
  },
] as const;

/** The claim on the left stays put while the reasons scroll past on the right. */
export function WhyHandmade() {
  const reduce = useReducedMotion();
  const enter = useEntrance(reduce);

  return (
    <section className={styles.why} data-nav="light">
      <div className={styles.whyInner}>
        <div className={styles.whySticky}>
          <h2 className={styles.whyTitle}>
            Some call it
            <br />
            slow.
          </h2>
          <p className={styles.whyTag}>
            <Flame size={14} /> We take that as a compliment
          </p>
          <p className={styles.whyLead}>
            A candle takes two weeks to cure. Resin takes three days to set. Clay has to be fired twice.
            We could speed all of it up. We would just have to stop making it ourselves.
          </p>
        </div>

        <ol className={styles.facts}>
          {FACTS.map(({ icon: Icon, title, body, mascot }, i) => (
            <li key={title} className={styles.fact}>
              <motion.div
                className={styles.factInner}
                style={{ ['--fact-color' as string]: getMascot(mascot)?.palette.base }}
                {...enter(i, i * 0.06)}
              >
                <span className={styles.factIcon} aria-hidden>
                  <Icon size={20} />
                </span>
                <div>
                  <h3 className={styles.factTitle}>{title}</h3>
                  <p className={styles.factBody}>{body}</p>
                </div>
              </motion.div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The thick curved ribbon banner, with a maker peeking in from each side. */
function Ribbon() {
  return (
    <div className={styles.ribbonWrap} aria-hidden>
      {/* Mascots stand at the outer edges — upper bodies visible above the band */}
      <Image src="/mascots/sparky.png" alt="" width={260} height={380} className={`${styles.ribbonMascot} ${styles.ribbonLeft}`} />
      <Image src="/mascots/sparshy.png" alt="" width={260} height={380} className={`${styles.ribbonMascot} ${styles.ribbonRight}`} />
      <svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMid meet" className={styles.arcSvg}>
        <defs>
          {/* Band path spans the full width — edge to edge */}
          <path id="arc-band" d="M -20 205 A 2200 2200 0 0 1 1220 205" fill="none" />
          {/* Text path is narrower — sits only in the CENTER, clear of the mascots */}
          <path id="arc-text-path" d="M 240 205 A 2200 2200 0 0 1 960 205" fill="none" />
        </defs>
        {/* The gold band: full width, round caps */}
        <path d="M -20 205 A 2200 2200 0 0 1 1220 205" fill="none" stroke="#f0c010" strokeWidth="100" strokeLinecap="round" />
        {/* Text only in the centre so mascots never overlap it */}
        <text className={styles.arcText}>
          <textPath
            href="#arc-text-path"
            startOffset="50%"
            textAnchor="middle"
            textLength="700"
            lengthAdjust="spacingAndGlyphs"
          >
            Handmade with love ✦ Made by hand, not machine
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export interface Voice {
  name: string;
  location: string;
  product: string;
  text: string;
  rating?: number;
}

/** Solid studio colours the cards cycle through — bold, not pastel. */
const DECK_COLORS = ['#D9622B', '#C94F6B', '#2F8F6B', '#6E4FA3', '#C9432F'];

/**
 * What people said, as a deck that builds up in one place: the section pins
 * while you scroll and each card drops onto the pile, the one before it
 * peeking out from behind. Pinned means the whole thing stays short.
 */
export function Voices({ eyebrow, heading, items }: { eyebrow: string; heading: string; items: Voice[] }) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);

  const cards = items.slice(0, 4);

  // How many cards have landed comes from how far through the pinned
  // section you are.
  useEffect(() => {
    if (cards.length === 0) return;
    let frame = 0;
    const read = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = wrapRef.current;
        if (!el) return;
        const travel = el.offsetHeight - window.innerHeight;
        if (travel <= 0) return;
        const past = Math.min(Math.max(-el.getBoundingClientRect().top, 0), travel);
        setShown(Math.min(cards.length - 1, Math.floor((past / travel) * cards.length)));
      });
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, [cards.length]);

  if (cards.length === 0) return null;

  return (
    <div ref={wrapRef} className={styles.voicesScroller}>
      <section className={styles.voices} data-nav="light">
        <Ribbon />
        <div className={styles.voicesHead}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2 className={styles.voicesTitle}>{heading}</h2>
          <span className={styles.voicesTab}>Testimonials</span>
        </div>

        <div className={styles.deck}>
          {/* Two slivers of colour peeking out above the current card, like
              the rest of the stack waiting underneath it. */}
          <div
            className={styles.deckPeekFar}
            style={{ '--card-color': DECK_COLORS[(shown + 2) % DECK_COLORS.length] } as React.CSSProperties}
            aria-hidden
          />
          <div
            className={styles.deckPeekNear}
            style={{ '--card-color': DECK_COLORS[(shown + 1) % DECK_COLORS.length] } as React.CSSProperties}
            aria-hidden
          />

          <AnimatePresence mode="popLayout" initial={false}>
            {cards[shown] && (
              <motion.div
                key={cards[shown].name}
                className={styles.deckCard}
                style={{ '--card-color': DECK_COLORS[shown % DECK_COLORS.length] } as React.CSSProperties}
                initial={reduce ? false : { opacity: 0, y: 60, scale: 0.95, rotate: 2 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -30, scale: 0.96, rotate: -2 }}
                transition={{ type: 'spring', stiffness: 170, damping: 24, mass: 0.8 }}
              >
                <Quote size={26} className={styles.deckMark} aria-hidden />
                <span className={styles.deckRating} aria-hidden>
                  <Star size={12} fill="currentColor" /> {(cards[shown].rating ?? 5).toFixed(1)}
                </span>

                <div className={styles.deckWho}>
                  <span className={styles.deckInitials} aria-hidden>
                    {cards[shown].name
                      .split(' ')
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                  <span>
                    <span className={styles.deckName}>{cards[shown].name}</span>
                    <span className={styles.deckTag}>
                      {cards[shown].location} · {cards[shown].product}
                    </span>
                  </span>
                </div>

                <p className={styles.deckText}>{cards[shown].text}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className={styles.deckCount} aria-hidden>
          {String(shown + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}
        </p>
      </section>
    </div>
  );
}

export interface JournalPost {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  image: string;
  readTime: string;
}

/** Three stories from the journal, as cards. */
export function JournalTeaser({ posts }: { posts: JournalPost[] }) {
  const reduce = useReducedMotion();
  const enter = useEntrance(reduce);
  if (posts.length === 0) return null;

  return (
    <section className={styles.journal} data-nav="light">
      <div className={styles.journalHead}>
        <div>
          <p className={styles.eyebrow}>From the journal</p>
          <h2 className={styles.voicesTitle}>Behind the bench</h2>
        </div>
        <Link href="/blog" className={styles.journalAll}>
          Read all <ArrowUpRight size={16} />
        </Link>
      </div>

      <div className={styles.journalRow}>
        {posts.slice(0, 3).map((p, i) => (
          <motion.div key={p.slug} {...enter(i + 3, i * 0.08)}>
            <Link href={`/blog/${p.slug}`} className={styles.post}>
              <span className={styles.postMedia}>
                {p.image ? (
                  <Image
                    src={p.image}
                    alt=""
                    width={600}
                    height={420}
                    sizes="(max-width: 900px) 90vw, 340px"
                    unoptimized={isRemoteImage(p.image)}
                    className={styles.postImg}
                  />
                ) : null}
                <span className={styles.postTag}>{p.category}</span>
              </span>
              <span className={styles.postTitle}>{p.title}</span>
              <span className={styles.postExcerpt}>{p.excerpt}</span>
              <span className={styles.postMeta}>{p.readTime}</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
