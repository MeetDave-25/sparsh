'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import ProductImage from '@/components/product/ProductImage';
import { MASCOTS, paletteStyle, type Mascot } from '@/lib/mascots';
import styles from './CraftScroll.module.css';

const EASE = [0.22, 1, 0.36, 1] as const;

export interface CraftProduct {
  id: string;
  name: string;
  priceRange: string;
  images: string[];
}

export interface CraftSection {
  id: string;
  products: CraftProduct[];
}

/** A different entrance for each maker, so the scroll never repeats itself. */
const ENTRANCES: Record<string, number>[] = [
  { x: -120, rotate: -10 },
  { x: 120, rotate: 10 },
  { y: 110, scale: 0.88 },
  { scale: 0.55, rotate: 14 },
  { y: -90, rotate: -12 },
  { x: 90, y: 70, rotate: 16 },
];

export default function CraftScroll({ sections }: { sections: CraftSection[] }) {
  const byId = new Map(sections.map((s) => [s.id, s.products]));

  return (
    <div className={styles.scroll}>
      {MASCOTS.map((m, i) => (
        <CraftPanel key={m.id} mascot={m} index={i} products={byId.get(m.id) ?? []} />
      ))}
    </div>
  );
}

function CraftPanel({
  mascot,
  index,
  products,
}: {
  mascot: Mascot;
  index: number;
  products: CraftProduct[];
}) {
  const reduce = useReducedMotion();
  const from = ENTRANCES[index % ENTRANCES.length];
  const [said, setSaid] = useState<number | null>(null);
  const [hop, setHop] = useState(false);

  const enter = (delay = 0, custom?: Record<string, number>) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, ...(custom ?? { y: 40 }) },
          whileInView: { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.9, delay, ease: EASE },
        };

  // The maker's name pops in with a little overshoot, instead of just fading.
  const popIn = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, scale: 0.4, rotate: index % 2 ? 10 : -10 },
          whileInView: { opacity: 1, scale: 1, rotate: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.6, delay, ease: [0.34, 1.56, 0.64, 1] as const },
        };

  const surprise = () => {
    setSaid((i) => (i === null ? 0 : (i + 1) % mascot.lines.length));
    setHop(true);
    window.setTimeout(() => setHop(false), 620);
  };

  return (
    <section
      className={`${styles.panel} ${index % 2 ? styles.flipped : ''}`}
      data-nav="light"
      style={{ ...paletteStyle(mascot), '--chars': mascot.word.length } as CSSProperties}
      aria-labelledby={`craft-${mascot.id}`}
    >
      <span className={styles.glow} aria-hidden />
      <motion.span className={styles.word} aria-hidden {...enter(0, { scale: 1.1 })}>
        {mascot.word}
      </motion.span>

      <div className={styles.inner}>
        <motion.div className={styles.figureWrap} {...enter(0, from)}>
          <div
            className={`${styles.figure} ${hop ? styles.hopping : ''}`}
            onClick={surprise}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                surprise();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={`Hear something from ${mascot.name}`}
          >
            {/* The decorative ring every maker stands inside. */}
            <span className={styles.ring} aria-hidden />
            <span className={styles.ringDashed} aria-hidden />

            {said !== null && (
              <p className={styles.bubble} key={said} role="status">
                {mascot.lines[said]}
              </p>
            )}

            <Image
              src={`/mascots/${mascot.id}.png`}
              alt={`${mascot.name}, the SpArsh ${mascot.species} who makes ${mascot.craft.toLowerCase()}`}
              width={900}
              height={1300}
              sizes="(max-width: 900px) 62vw, 26vw"
              draggable={false}
              className={styles.art}
            />
            <span className={styles.shadow} aria-hidden />

            <span className={styles.poke}>
              <Sparkles size={13} /> Click {mascot.name}
            </span>
          </div>
        </motion.div>

        <div className={styles.copy}>
          <motion.p className={styles.craft} {...enter(0.12)}>
            {mascot.craft}
          </motion.p>
          <motion.h2 id={`craft-${mascot.id}`} className={styles.name} {...popIn(0.18)}>
            {mascot.name}
          </motion.h2>
          <motion.p className={styles.line} {...enter(0.24)}>
            {mascot.headline}
          </motion.p>

          {products.length > 0 ? (
            <motion.ul className={styles.products} {...enter(0.3)}>
              {products.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.id}`} className={styles.product}>
                    <span className={styles.productMedia}>
                      <ProductImage
                        src={p.images[0]}
                        alt={p.name}
                        width={400}
                        height={400}
                        sizes="(max-width: 900px) 30vw, 140px"
                        className={styles.productImg}
                      />
                    </span>
                    <span className={styles.productName}>{p.name}</span>
                    <span className={styles.productPrice}>{p.priceRange}</span>
                  </Link>
                </li>
              ))}
            </motion.ul>
          ) : (
            <motion.p className={styles.empty} {...enter(0.3)}>
              {mascot.empty.body}
            </motion.p>
          )}

          <motion.div {...enter(0.36)}>
            <Link href={`/world/${mascot.id}`} className={styles.enter}>
              Enter {mascot.name}&apos;s world <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
