import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';
import ProductImage from '@/components/product/ProductImage';
import { getWhatsAppDirectURL } from '@/lib/whatsapp';
import { MASCOTS, type Mascot } from '@/lib/mascots';
import styles from './World.module.css';

export interface WorldProduct {
  id: string;
  name: string;
  shortDesc: string;
  priceRange: string;
  images: string[];
}

/**
 * How the craft is made. The maker stays pinned on the left while the three
 * steps scroll past on the right.
 */
export function WorldStory({ mascot }: { mascot: Mascot }) {
  return (
    <section className={styles.story} data-nav="light">
      <div className={styles.storyInner}>
        <div className={styles.storySticky}>
          <p className={styles.eyebrow}>How it is made</p>
          <h2 className={styles.storyTitle}>
            Three steps,
            <br />
            and a lot of waiting
          </h2>
          <span className={styles.storyFigure}>
            <Image
              src={`/mascots/${mascot.id}.png`}
              alt=""
              width={600}
              height={860}
              sizes="(max-width: 900px) 46vw, 340px"
              className={styles.storyArt}
            />
          </span>
          <p className={styles.storyQuote}>{mascot.lines[0]}</p>
        </div>

        <ol className={styles.steps}>
          {mascot.story.map((step, i) => (
            <li key={step.title} className={styles.step}>
              <Reveal variant="up" amount={0.4} className={styles.stepInner}>
                <span className={styles.stepNum}>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepBody}>{step.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Only this maker's products — or a proper invitation when there are none yet. */
export function WorldCollection({ mascot, products }: { mascot: Mascot; products: WorldProduct[] }) {
  return (
    <section className={styles.collection} id="collection" data-nav="light">
      <div className={styles.sectionHead}>
        <p className={styles.eyebrow}>{mascot.craft}</p>
        <h2 className={styles.sectionTitle}>
          {products.length > 0 ? `From ${mascot.name}'s bench` : mascot.empty.title}
        </h2>
      </div>

      {products.length === 0 ? (
        <Reveal variant="zoom" className={styles.emptyCard}>
          <p className={styles.emptyBody}>{mascot.empty.body}</p>
          <Link href="/customize" className={styles.primaryBtn}>
            {mascot.invite.cta} <ArrowRight size={16} />
          </Link>
        </Reveal>
      ) : (
        <div className={styles.grid}>
          {products.map((p, i) => (
            <Reveal key={p.id} variant="up" delay={Math.min(i, 4) * 0.06}>
              <Link href={`/products/${p.id}`} className={styles.card}>
                <span className={styles.cardMedia}>
                  <ProductImage
                    src={p.images[0]}
                    alt={p.name}
                    width={600}
                    height={600}
                    sizes="(max-width: 700px) 50vw, 300px"
                    className={styles.cardImg}
                  />
                </span>
                <span className={styles.cardName}>{p.name}</span>
                <span className={styles.cardDesc}>{p.shortDesc}</span>
                <span className={styles.cardPrice}>{p.priceRange}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

/** The custom-order pitch, in the maker's voice. */
export function WorldInvite({ mascot }: { mascot: Mascot }) {
  return (
    <section className={styles.invite} id="invite" data-nav="dark">
      <Reveal variant="up" className={styles.inviteInner}>
        <p className={styles.eyebrow}>Made to order</p>
        <h2 className={styles.inviteTitle}>{mascot.invite.title}</h2>
        <p className={styles.inviteBody}>{mascot.invite.body}</p>
        <div className={styles.heroActions}>
          <Link href="/customize" className={styles.primaryBtn}>
            {mascot.invite.cta} <ArrowRight size={16} />
          </Link>
          <a href={getWhatsAppDirectURL()} target="_blank" rel="noopener noreferrer" className={styles.ghostBtn}>
            <MessageCircle size={16} /> WhatsApp us
          </a>
        </div>
      </Reveal>
    </section>
  );
}

/** The other five, so you can hop worlds without going back to the hall. */
export function WorldSiblings({ mascot }: { mascot: Mascot }) {
  const others = MASCOTS.filter((m) => m.id !== mascot.id);

  return (
    <section className={styles.siblings} data-nav="light">
      <div className={styles.sectionHead}>
        <p className={styles.eyebrow}>Elsewhere in the studio</p>
        <h2 className={styles.sectionTitle}>Meet the others</h2>
      </div>
      <div className={styles.siblingRow}>
        {others.map((m) => (
          <Link
            key={m.id}
            href={`/world/${m.id}`}
            className={styles.sibling}
            style={{ ['--sib' as string]: m.palette.base }}
          >
            <Image
              src={`/mascots/${m.id}.png`}
              alt={`${m.name} — ${m.craft}`}
              width={300}
              height={420}
              sizes="(max-width: 700px) 30vw, 150px"
              className={styles.siblingArt}
            />
            <span className={styles.siblingName}>{m.name}</span>
            <span className={styles.siblingCraft}>{m.craft}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
