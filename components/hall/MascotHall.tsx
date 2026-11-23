'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MASCOTS, paletteStyle } from '@/lib/mascots';
import styles from './MascotHall.module.css';

const COUNT = MASCOTS.length;

/**
 * Each maker tumbles in from below, settles upright, then tumbles back out
 * through the top as the next one arrives. `dir` is +1 scrolling down and
 * -1 scrolling back up, so the motion always runs the way you are travelling.
 */
const FIGURE = {
  enter: (dir: number) => ({
    opacity: 0,
    y: dir > 0 ? '55%' : '-55%',
    x: dir > 0 ? '14%' : '-14%',
    rotate: dir > 0 ? 20 : -20,
    scale: 0.86,
  }),
  center: { opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 },
  exit: (dir: number) => ({
    opacity: 0,
    y: dir > 0 ? '-70%' : '70%',
    x: dir > 0 ? '-12%' : '12%',
    rotate: dir > 0 ? -18 : 18,
    scale: 0.9,
  }),
};

const FADE = {
  enter: { opacity: 0, scale: 1.08 },
  center: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.96 },
};

const SPRING = { type: 'spring', stiffness: 160, damping: 22, mass: 0.9 } as const;
const EASE = { duration: 0.4, ease: [0.22, 1, 0.36, 1] } as const;

/**
 * The maker panel under the hero. It pins to the screen while you scroll
 * through it, swapping one maker for the next as you go — each tumbling out
 * through the top while the next rises into place.
 */
export default function MascotHall() {
  const [[index, dir], setSlide] = useState<[number, number]>([0, 1]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const active = MASCOTS[index];

  // Which maker is showing comes straight from how far you are through the
  // pinned section.
  useEffect(() => {
    let frame = 0;
    const read = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = wrapRef.current;
        if (!el) return;
        const travel = el.offsetHeight - window.innerHeight;
        if (travel <= 0) return;
        const past = Math.min(Math.max(-el.getBoundingClientRect().top, 0), travel);
        const next = Math.min(COUNT - 1, Math.floor((past / travel) * COUNT));
        setSlide(([i, d]) => (i === next ? [i, d] : [next, next > i ? 1 : -1]));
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
  }, []);

  /** Scrolls to where the given maker takes over, so the controls and the
   *  scroll position never disagree. */
  const scrollToMaker = (next: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const travel = el.offsetHeight - window.innerHeight;
    const top = el.offsetTop + (travel * (next + 0.5)) / COUNT;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <div ref={wrapRef} className={styles.scroller}>
      <section
        className={styles.stage}
        data-nav="light"
        style={paletteStyle(active) as CSSProperties}
        aria-roledescription="carousel"
        aria-label="The six makers of SpArsh"
      >
        <p className={styles.eyebrow}>SpArsh Divine Art Studio — meet the makers</p>

        <div className={styles.viewport}>
          <AnimatePresence initial={false} mode="popLayout" custom={dir}>
            <motion.div
              key={active.id}
              className={styles.slide}
              style={{ ['--chars' as string]: active.name.length }}
              custom={dir}
              variants={reduce ? undefined : FADE}
              initial="enter"
              animate="center"
              exit="exit"
              transition={EASE}
            >
              <span className={styles.bigWord} aria-hidden>
                {active.name}
              </span>

              {/* The craft, on its own at the left — never over the artwork. */}
              <span className={styles.flag}>{active.craft}</span>

              <motion.div
                className={styles.figure}
                custom={dir}
                variants={reduce ? undefined : FIGURE}
                initial="enter"
                animate="center"
                exit="exit"
                transition={SPRING}
              >
                <Image
                  src={`/mascots/${active.id}.png`}
                  alt={`${active.name}, the SpArsh ${active.species} who makes ${active.craft.toLowerCase()}`}
                  width={900}
                  height={1300}
                  sizes="(max-width: 760px) 74vw, 36vw"
                  priority
                  draggable={false}
                  className={styles.artImg}
                />
              </motion.div>

              {/* The stamp sitting on the artwork, like a sticker. */}
              <Link href={`/world/${active.id}`} className={styles.badge}>
                Enter
                <br />
                world
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        <p className={styles.caption} key={active.id}>
          {active.headline}
        </p>

        <nav className={styles.rail} aria-label="Choose a maker">
          <span className={styles.count}>
            {String(index + 1).padStart(2, '0')} <i>/ {String(COUNT).padStart(2, '0')}</i>
          </span>
          <ul className={styles.dots}>
            {MASCOTS.map((m, i) => (
              <li key={m.id}>
                <button
                  type="button"
                  className={`${styles.dot} ${i === index ? styles.dotOn : ''}`}
                  onClick={() => scrollToMaker(i)}
                  aria-label={`Show ${m.name}, ${m.craft}`}
                  aria-current={i === index}
                >
                  <span>{m.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <Link href="/products" className={styles.browse}>
            Browse everything
          </Link>
        </nav>
      </section>
    </div>
  );
}
