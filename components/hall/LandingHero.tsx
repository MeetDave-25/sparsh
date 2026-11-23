'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { isRemoteImage } from '@/lib/homeContent';
import { getMascot, paletteStyle } from '@/lib/mascots';
import styles from './LandingHero.module.css';

/** Sparky opens the site, so the hero wears his colours rather than a fixed theme. */
const HOST = getMascot('sparky');

/** Things Sparky says when you poke him. */
const LINES = [
  'Namaste! I am Sparky 🔥',
  'Six of us work here, you know',
  'Everything you see, we made by hand',
  'Scroll down — meet the others',
];

/** Where the floating pieces sit, and how hard each one reacts to the cursor.
 * Like the scattered pieces in the reference hero, these are the real things
 * the studio makes — not clipart — at mixed sizes and depths. */
const SPOTS: {
  top: string;
  left?: string;
  right?: string;
  size: string;
  depth: number;
  tilt: number;
}[] = [
  { top: '13%', left: '7%', size: '7.5rem', depth: 1.5, tilt: -8 },
  { top: '19%', right: '8%', size: '6.5rem', depth: 1.9, tilt: 7 },
  { top: '57%', left: '4%', size: '5.5rem', depth: 2.4, tilt: 11 },
  { top: '62%', right: '5%', size: '8rem', depth: 1.2, tilt: -6 },
  { top: '36%', left: '15%', size: '4.4rem', depth: 2.8, tilt: 14 },
  { top: '40%', right: '16%', size: '4.8rem', depth: 2.6, tilt: -12 },
  { top: '79%', left: '21%', size: '5rem', depth: 2.1, tilt: 5 },
  { top: '76%', right: '22%', size: '4.2rem', depth: 3, tilt: -10 },
];

/** Only gold sparks drift past — object emoji read as clipart next to the
 * real photography, which is what made the opening look unfinished. */
const FALLERS = Array.from({ length: 9 }, (_, i) => ({
  emoji: '✦',
  left: `${(i * 97 + 6) % 100}%`,
  size: 0.55 + ((i * 37) % 7) / 14,
  duration: 13 + ((i * 7) % 9),
  delay: -((i * 5) % 16),
}));

/**
 * The top of the landing page: the studio's promise set huge, Sparky standing
 * in front of it turning to follow the cursor, and a few of the things the
 * studio makes floating around him.
 */
export default function LandingHero({ floaters = [] }: { floaters?: string[] }) {
  const figureRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [said, setSaid] = useState<number | null>(null);
  const [hop, setHop] = useState(false);
  // A photo that will not load would leave an empty ring floating there.
  const [broken, setBroken] = useState<string[]>([]);

  // Sparky leans towards the cursor; the pieces around him drift further.
  useEffect(() => {
    if (reduce) return;
    const figure = figureRef.current;
    const layer = layerRef.current;
    if (!figure) return;

    const at = { x: 0, y: 0 };
    const to = { x: 0, y: 0 };
    let idleFrom = performance.now();
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      to.x = (e.clientX / window.innerWidth - 0.5) * 2;
      to.y = (e.clientY / window.innerHeight - 0.5) * 2;
      idleFrom = performance.now();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // With no cursor about, he looks around on his own.
      if (now - idleFrom > 3000) {
        to.x = Math.sin(now / 2600) * 0.5;
        to.y = Math.sin(now / 3700) * 0.25;
      }
      at.x += (to.x - at.x) * 0.06;
      at.y += (to.y - at.y) * 0.06;
      figure.style.transform =
        `translate3d(${at.x * 20}px, ${at.y * 12}px, 0) rotateY(${at.x * 9}deg) rotateX(${-at.y * 4}deg)`;
      if (layer) {
        layer.style.setProperty('--px', String(at.x));
        layer.style.setProperty('--py', String(at.y));
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [reduce]);

  const poke = () => {
    setSaid((i) => (i === null ? 0 : (i + 1) % LINES.length));
    setHop(true);
    window.setTimeout(() => setHop(false), 620);
  };

  return (
    <section
      className={styles.hero}
      data-nav="light"
      style={HOST ? (paletteStyle(HOST) as React.CSSProperties) : undefined}
    >
      <div className={styles.fallers} aria-hidden>
        {FALLERS.map((f, i) => (
          <span
            key={i}
            className={styles.faller}
            style={
              {
                left: f.left,
                fontSize: `${f.size}rem`,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
              } as React.CSSProperties
            }
          >
            {f.emoji}
          </span>
        ))}
      </div>

      <div className={styles.layer} ref={layerRef} aria-hidden>
        <span className={`${styles.orb} ${styles.orbA}`} />
        <span className={`${styles.orb} ${styles.orbB}`} />
        {floaters
          .filter((src) => !broken.includes(src))
          .slice(0, SPOTS.length)
          .map((src, i) => (
            <span
              key={src}
              className={styles.floater}
              style={
                {
                  top: SPOTS[i].top,
                  left: SPOTS[i].left,
                  right: SPOTS[i].right,
                  // --size, not `size`: a bare `size` is not a CSS property, so
                  // every piece silently rendered at the same fallback width.
                  ['--size' as string]: SPOTS[i].size,
                  ['--depth' as string]: SPOTS[i].depth,
                  ['--tilt' as string]: `${SPOTS[i].tilt}deg`,
                } as React.CSSProperties
              }
            >
              <Image
                src={src}
                alt=""
                width={220}
                height={220}
                sizes="140px"
                unoptimized={isRemoteImage(src)}
                onError={() => setBroken((b) => [...b, src])}
                className={styles.floaterImg}
              />
            </span>
          ))}
      </div>

      <div className={styles.inner}>
        <p className={styles.eyebrow}>SpArsh Divine Art Studio</p>

        <div className={styles.stack}>
          <h1 className={styles.title} aria-label="Handmade with love">
            <span>Handmade</span>
            <span>with love</span>
          </h1>

          <div
            ref={figureRef}
            className={`${styles.figure} ${hop ? styles.hopping : ''}`}
            onClick={poke}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                poke();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Say hello to Sparky"
          >
            {said !== null && (
              <p className={styles.bubble} key={said} role="status">
                {LINES[said]}
              </p>
            )}
            <Image
              src="/mascots/sparky.png"
              alt="Sparky, the SpArsh red panda who makes resin art"
              width={900}
              height={1300}
              sizes="(max-width: 900px) 68vw, 28vw"
              priority
              draggable={false}
              className={styles.art}
            />
            <span className={styles.pedestal} aria-hidden />
          </div>
        </div>

        <p className={styles.sub}>
          Candles poured by hand, resin set with real flowers, clay, concrete and pipe cleaners.
          Six makers, one small studio in India.
        </p>

        <div className={styles.actions}>
          <a href="#makers" className={styles.primary}>
            Meet the makers <ArrowDown size={16} />
          </a>
          <Link href="/products" className={styles.ghost}>
            Browse everything <ArrowRight size={15} />
          </Link>
        </div>

        <p className={styles.poke}>Psst — click Sparky</p>
      </div>
    </section>
  );
}
