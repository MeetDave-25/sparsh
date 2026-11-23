import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { getContent } from '@/lib/siteContent';
import { isRemoteImage } from '@/lib/homeContent';
import styles from './blog.module.css';

export const metadata: Metadata = {
  title: 'Journal | Sparsh Divine Art Studio',
  description: 'Read our latest thoughts on handcrafted goods, care tips for candles and jewelry, and stories behind our creations.',
};

export default async function BlogPage() {
  const { hero, posts } = await getContent('journal');
  const [lead, ...rest] = posts.items;

  return (
    <div className={styles.page} data-nav="light">
      <section className={styles.hero}>
        <p className={styles.eyebrow}>{hero.eyebrow}</p>
        <h1 className={styles.heroTitle}>
          {hero.title} {hero.accent}
        </h1>
        {hero.subtitle && <p className={styles.heroSubtitle}>{hero.subtitle}</p>}
      </section>

      {!lead && <p className={styles.empty}>New stories are on their way.</p>}

      {lead && (
        <Link href={`/blog/${lead.slug}`} className={styles.featured}>
          <span className={styles.featuredImage}>
            {lead.image && (
              <Image
                src={lead.image}
                alt={lead.title}
                fill
                sizes="(max-width: 900px) 100vw, 55vw"
                style={{ objectFit: 'cover' }}
                priority
                unoptimized={isRemoteImage(lead.image)}
              />
            )}
            <span className={styles.categoryBadge}>{lead.category}</span>
          </span>
          <span className={styles.featuredBody}>
            <span className={styles.featuredLabel}>Featured story</span>
            <span className={styles.featuredTitle}>{lead.title}</span>
            <span className={styles.excerpt}>{lead.excerpt}</span>
            <span className={styles.meta}>
              <span>{lead.date}</span>
              <span>·</span>
              <span>{lead.readTime}</span>
            </span>
            <span className={styles.readMore}>
              Read article <ArrowUpRight size={16} />
            </span>
          </span>
        </Link>
      )}

      <div className={styles.grid}>
        {rest.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className={styles.cardLink}>
            <span className={styles.imageWrapper}>
              {post.image && (
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 700px) 100vw, 360px"
                  style={{ objectFit: 'cover' }}
                  unoptimized={isRemoteImage(post.image)}
                />
              )}
              <span className={styles.categoryBadge}>{post.category}</span>
            </span>
            <span className={styles.postTitle}>{post.title}</span>
            <span className={styles.excerpt}>{post.excerpt}</span>
            <span className={styles.meta}>
              <span>{post.date}</span>
              <span>·</span>
              <span>{post.readTime}</span>
            </span>
            <span className={styles.readMore}>
              Read article <ArrowUpRight size={16} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
