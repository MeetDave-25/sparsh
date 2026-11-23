'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ArrowLeft, ArrowDown } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import type { Mascot } from '@/lib/mascots';
import styles from './World.module.css';

/** The maker, life-size, drifting a little with the cursor. */
export default function WorldHero({ mascot }: { mascot: Mascot }) {
  const artRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const art = artRef.current;
    if (!art) return;

    const look = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      look.x += (target.x - look.x) * 0.06;
      look.y += (target.y - look.y) * 0.06;
      art.style.transform = `translate3d(${look.x * 14}px, ${look.y * 10}px, 0) rotateY(${look.x * 5}deg)`;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [reduce]);

  return (
    <header className={styles.hero} data-nav="light">
      {/* The craft, printed across the page behind the maker. */}
      <span
        className={styles.heroWord}
        style={{ '--chars': mascot.word.length } as CSSProperties}
        aria-hidden
      >
        {mascot.word}
      </span>

      <div className={styles.heroInner}>
        <div className={styles.heroText}>
          <Link href="/" className={styles.back}>
            <ArrowLeft size={15} /> All six makers
          </Link>
          <p className={styles.flag}>
            {mascot.emoji} {mascot.craft}
          </p>
          <h1 className={styles.heroTitle}>{mascot.headline}</h1>
          <p className={styles.heroIntro}>{mascot.intro}</p>
          <div className={styles.heroActions}>
            <a href="#collection" className={styles.primaryBtn}>
              See the collection <ArrowDown size={16} />
            </a>
            <a href="#invite" className={styles.ghostBtn}>
              {mascot.invite.cta}
            </a>
          </div>
          <p className={styles.signature}>
            — {mascot.name}, the {mascot.species.toLowerCase()}
          </p>
        </div>

        <div className={styles.heroArt} ref={artRef}>
          <Image
            src={`/mascots/${mascot.id}.png`}
            alt={`${mascot.name}, the SpArsh ${mascot.species} who makes ${mascot.craft.toLowerCase()}`}
            width={900}
            height={1300}
            sizes="(max-width: 900px) 72vw, 460px"
            priority
            className={styles.heroArtImg}
          />
        </div>
      </div>
    </header>
  );
}
