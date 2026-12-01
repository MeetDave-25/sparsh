'use client';

import { useState, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import { getMascot, paletteStyle } from '@/lib/mascots';
import { whatsappLink } from '@/lib/content/docs';
import { useSite } from '@/components/layout/SiteProvider';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import ChatPanel from '@/components/chatbot/ChatPanel';
import styles from './FloatingActions.module.css';

/** Olly — "I do not make one craft, I make yours" — is already the studio's
 * own guide voice, so the help bot borrows his colours rather than a new palette. */
const CHAT_HOST = getMascot('olly')!;

const DIAL_MOTION = {
  initial: { opacity: 0, y: 10, scale: 0.9 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 10, scale: 0.9 },
};

/**
 * The site's one fixed-position contact button. It used to be two — a
 * WhatsApp circle and a separate chat bubble stacked on top of it — which
 * meant two permanent icons sat over whatever page content happened to be
 * in that corner on every single page. Now there's one launcher; a second
 * channel only appears as a labelled option while you're choosing, then
 * folds away again.
 */
export default function FloatingActions() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { contact, features } = useSite();
  const [dialOpen, setDialOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  if (pathname.startsWith('/admin')) return null;

  const whatsappOn = features.whatsappButton;
  const chatOn = features.chatbot;
  const wa = whatsappLink(contact.whatsappNumber);

  if (!whatsappOn && !chatOn) return null;

  // Only one channel: the launcher IS that channel, no menu needed.
  if (whatsappOn && !chatOn) {
    return (
      <div className={styles.wrap}>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.fab} ${styles.fabWhatsapp}`}
          aria-label="Chat with us on WhatsApp"
          id="whatsapp-float-btn"
        >
          <WhatsAppIcon size={28} />
        </a>
      </div>
    );
  }

  if (chatOn && !whatsappOn) {
    return (
      <div style={paletteStyle(CHAT_HOST) as CSSProperties}>
        <div className={styles.wrap}>
          <button
            type="button"
            className={`${styles.fab} ${styles.fabChat}`}
            onClick={() => setChatOpen((o) => !o)}
            aria-label={chatOpen ? 'Close help chat' : 'Open help chat'}
            aria-expanded={chatOpen}
          >
            {chatOpen ? <X size={22} /> : <MessageCircle size={22} />}
          </button>
        </div>
        <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} />
      </div>
    );
  }

  // Both channels: one neutral launcher opens a small labelled speed-dial.
  const expanded = dialOpen || chatOpen;

  return (
    <div style={paletteStyle(CHAT_HOST) as CSSProperties}>
      <div className={styles.wrap}>
        <AnimatePresence>
          {dialOpen && !chatOpen && (
            <motion.div
              className={styles.dial}
              initial={reduce ? false : 'initial'}
              animate="animate"
              exit={reduce ? undefined : 'exit'}
            >
              <motion.button
                type="button"
                className={`${styles.dialItem} ${styles.dialChat}`}
                onClick={() => {
                  setDialOpen(false);
                  setChatOpen(true);
                }}
                variants={reduce ? undefined : DIAL_MOTION}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              >
                <span className={styles.dialIcon} aria-hidden>
                  <MessageCircle size={16} />
                </span>
                Chat with us
              </motion.button>
              <motion.a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.dialItem} ${styles.dialWhatsapp}`}
                onClick={() => setDialOpen(false)}
                variants={reduce ? undefined : DIAL_MOTION}
                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.04 }}
              >
                <span className={styles.dialIcon} aria-hidden>
                  <WhatsAppIcon size={16} />
                </span>
                WhatsApp
              </motion.a>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          className={`${styles.fab} ${styles.fabNeutral}`}
          onClick={() => {
            if (chatOpen) {
              setChatOpen(false);
              return;
            }
            setDialOpen((o) => !o);
          }}
          aria-label={expanded ? 'Close contact options' : 'Contact us'}
          aria-expanded={expanded}
        >
          {expanded ? <X size={22} /> : <MessageCircle size={22} />}
        </button>
      </div>

      <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}
