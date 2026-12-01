'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Wordmark from '@/components/brand/Wordmark';
import { themeMode } from '@/lib/themes';
import { Mail, Phone, Heart, MapPin } from 'lucide-react';
import { useTheme } from '@/components/layout/ThemeProvider';
import { useSite } from '@/components/layout/SiteProvider';
import SocialIcon from '@/components/layout/SocialIcon';
import { FooterTrim } from '@/components/seasonal/SeasonArt';
import { whatsappLink } from '@/lib/content/docs';
import styles from './Footer.module.css';

export default function Footer() {
  const year = new Date().getFullYear();
  const pathname = usePathname();
  const { activeTheme } = useTheme();
  const { contact, social, footer, features } = useSite();
  const wa = whatsappLink(contact.whatsappNumber);
  // Admin has its own layout.
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className={styles.footer}>
      {features.seasonalDecor && <FooterTrim season={activeTheme.season} decor={activeTheme.decor} />}

      <div className={styles.footerTop}>
        <div className="container">
          <div className={styles.footerGrid}>
            {/* Brand Column */}
            <div className={styles.brandCol}>
              <Link href="/" className={styles.footerLogo} aria-label="Sparsh Divine Art Studio - Home">
                <Wordmark tone={themeMode(activeTheme)} size="lg" className={styles.footerLogoImg} />
              </Link>
              <p className={styles.brandDesc}>
                {footer.about} {footer.tagline && <span className="hindi-phrase">{footer.tagline}</span>}
              </p>
              {social.links.length > 0 && (
                <div className={styles.socialLinks}>
                  {social.links.map((s, i) => (
                    <a
                      key={`${s.url}-${i}`}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialBtn}
                      aria-label={`Follow us on ${s.label}`}
                      title={s.label}
                    >
                      <SocialIcon label={s.label} url={s.url} />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {footer.shopLinks.length > 0 && (
              <div className={styles.linksCol}>
                <h3 className={styles.colTitle}>Shop</h3>
                <ul className={styles.linkList}>
                  {footer.shopLinks.map((l, i) => (
                    <li key={`${l.href}-${i}`}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(footer.studioLinks.length > 0 || footer.showAdminLink) && (
              <div className={styles.linksCol}>
                <h3 className={styles.colTitle}>Studio</h3>
                <ul className={styles.linkList}>
                  {footer.studioLinks.map((l, i) => (
                    <li key={`${l.href}-${i}`}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                  {footer.showAdminLink && (
                    <li>
                      <Link href="/admin" className={styles.adminLink}>Studio Admin</Link>
                    </li>
                  )}
                </ul>
              </div>
            )}

            {/* Contact */}
            <div className={styles.contactCol}>
              <h3 className={styles.colTitle}>Get in Touch</h3>
              <div className={styles.contactList}>
                {contact.email && (
                  <a href={`mailto:${contact.email}`} className={styles.contactItem} id="footer-email">
                    <Mail size={16} />
                    <span>{contact.email}</span>
                  </a>
                )}
                {contact.phoneDisplay && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className={styles.contactItem} id="footer-whatsapp">
                    <Phone size={16} />
                    <span>{contact.phoneDisplay}</span>
                  </a>
                )}
                {contact.location && (
                  <div className={styles.contactItem}>
                    <MapPin size={16} />
                    <span>{contact.location}</span>
                  </div>
                )}
              </div>
              {footer.payments.length > 0 && (
                <div className={styles.paymentMethods}>
                  <p className={styles.payLabel}>We accept</p>
                  <div className={styles.payIcons}>
                    {footer.payments.map((p) => (
                      <span key={p} className={styles.payBadge}>{p}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <div className="container">
          <div className={styles.footerBottomInner}>
            <p>
              © {year} {footer.copyright}. Made with <Heart size={13} className={styles.heart} /> in India.
            </p>
            <p className={styles.footerBottomRight}>
              <Link href="/faq">FAQ</Link>
              <span>·</span>
              <Link href="/contact">Contact</Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
