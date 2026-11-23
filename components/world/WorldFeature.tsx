'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ProductImage from '@/components/product/ProductImage';
import styles from './WorldFeature.module.css';

export interface FeatureHighlight {
  /** The big line, e.g. "5 scents". */
  title: string;
  body: string;
  emoji: string;
}

export interface FeaturedProduct {
  id: string;
  name: string;
  description: string;
  priceRange: string;
  images: string[];
  highlights: FeatureHighlight[];
}

/** Each highlight arrives on its own panel, in its own shade. */
const PANELS = ['#D9622B', '#8E2B20', '#D9A32B', '#2F8F6B'];

/**
 * One piece, held up and turned over: the copy and the product stay pinned
 * while its highlights slide in from the right, one at a time, as you scroll.
 */
export default function WorldFeature({ product }: { product: FeaturedProduct }) {
  const [shown, setShown] = useState(0);
  const [turn, setTurn] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const count = product.highlights.length;

  // Which highlight is up, and how far the product has turned, both come
  // from how far through the pinned section you are.
  useEffect(() => {
    if (count === 0) return;
    let frame = 0;
    const read = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = wrapRef.current;
        if (!el) return;
        const travel = el.offsetHeight - window.innerHeight;
        if (travel <= 0) return;
        const past = Math.min(Math.max(-el.getBoundingClientRect().top, 0), travel);
        const progress = past / travel;
        setShown(Math.min(count - 1, Math.floor(progress * count)));
        setTurn(progress);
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
  }, [count]);

  if (count === 0) return null;
  const highlight = product.highlights[shown];

  return (
    <div
      ref={wrapRef}
      className={styles.scroller}
      style={{ ['--panels' as string]: count }}
    >
      <section className={styles.stage} data-nav="light" aria-label={`About ${product.name}`}>
        {/* The panel that slides across behind the highlight. */}
        <AnimatePresence initial={false}>
          <motion.span
            key={shown}
            className={styles.panel}
            style={{ background: PANELS[shown % PANELS.length] }}
            initial={reduce ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reduce ? undefined : { x: '-100%' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
          />
        </AnimatePresence>

        <div className={styles.inner}>
          <div className={styles.copy}>
            <h2 className={styles.ghost}>{product.name}</h2>
            <span className={styles.tag}>The one to start with</span>
            <p className={styles.lead}>{product.description}</p>
            <Link href={`/products/${product.id}`} className={styles.cta}>
              See {product.name} <ArrowRight size={15} />
            </Link>
          </div>

          {/* Turns slowly as you scroll, the way they hold a pack up to camera. */}
          <div
            className={styles.shot}
            style={
              {
                transform: reduce ? undefined : `rotate(${-8 + turn * 16}deg)`,
              } as CSSProperties
            }
          >
            <ProductImage
              src={product.images[0]}
              alt={product.name}
              width={700}
              height={700}
              sizes="(max-width: 900px) 56vw, 300px"
              className={styles.shotImg}
            />
            <span className={styles.price}>{product.priceRange}</span>
          </div>

          <div className={styles.points}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={shown}
                className={styles.point}
                initial={reduce ? false : { opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: -40 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <h3 className={styles.pointTitle}>
                  {highlight.title} <span aria-hidden>{highlight.emoji}</span>
                </h3>
                <p className={styles.pointBody}>{highlight.body}</p>
              </motion.div>
            </AnimatePresence>

            <p className={styles.step} aria-hidden>
              {String(shown + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
