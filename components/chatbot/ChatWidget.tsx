'use client';

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MessageCircle, Send, X } from 'lucide-react';
import { getMascot, paletteStyle } from '@/lib/mascots';
import { DEFAULT_SUGGESTIONS, type ChatLink } from '@/lib/chatbot';
import styles from './ChatWidget.module.css';

/** Olly — "I do not make one craft, I make yours" — is already the studio's
 * own guide voice, so the help bot wears his colours. */
const HOST = getMascot('olly')!;

type Message = { id: number; role: 'user' | 'bot'; text: string; links?: ChatLink[] };

const WELCOME: Message = {
  id: 0,
  role: 'bot',
  text: "Hi, I'm here to help! Ask me about our products, custom orders, shipping, or anything else.",
};

export default function ChatWidget({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [suggestions, setSuggestions] = useState<string[]>(DEFAULT_SUGGESTIONS);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending]);

  if (!enabled || pathname.startsWith('/admin')) return null;

  async function send(text: string) {
    const question = text.trim();
    if (!question || sending) return;
    setMessages((m) => [...m, { id: nextId.current++, role: 'user', text: question }]);
    setInput('');
    setSuggestions([]);
    setSending(true);
    try {
      const res = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setMessages((m) => [...m, { id: nextId.current++, role: 'bot', text: data.answer, links: data.links }]);
      setSuggestions(data.suggestions ?? []);
    } catch {
      setMessages((m) => [
        ...m,
        { id: nextId.current++, role: 'bot', text: "Sorry, something went wrong — please try again in a moment." },
      ]);
    } finally {
      setSending(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <div style={paletteStyle(HOST) as CSSProperties}>
      <button
        type="button"
        className={styles.launcher}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close help chat' : 'Open help chat'}
        aria-expanded={open}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className={styles.panel}
            role="dialog"
            aria-label="Help chat"
            initial={reduce ? false : { opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          >
            <div className={styles.head}>
              <span className={styles.headIcon} aria-hidden>
                <MessageCircle size={18} />
              </span>
              <div className={styles.headText}>
                <p className={styles.headTitle}>SpArsh Help</p>
                <p className={styles.headSub}>Usually replies instantly</p>
              </div>
              <button type="button" className={styles.closeBtn} onClick={() => setOpen(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <div className={styles.messages} ref={listRef}>
              {messages.map((m) => (
                <div key={m.id} className={`${styles.row} ${m.role === 'user' ? styles.rowUser : ''}`}>
                  <div className={`${styles.bubble} ${m.role === 'user' ? styles.bubbleUser : styles.bubbleBot}`}>
                    {m.text}
                    {m.links && m.links.length > 0 && (
                      <div className={styles.linkRow}>
                        {m.links.map((l) => (
                          <Link key={l.href} href={l.href} className={styles.linkChip} target={l.href.startsWith('http') ? '_blank' : undefined}>
                            {l.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {sending && (
                <div className={styles.row}>
                  <div className={`${styles.bubble} ${styles.bubbleBot} ${styles.typing}`}>
                    <span /><span /><span />
                  </div>
                </div>
              )}
            </div>

            {suggestions.length > 0 && (
              <div className={styles.suggestions}>
                {suggestions.map((s) => (
                  <button key={s} type="button" className={styles.suggestChip} onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form className={styles.form} onSubmit={onSubmit}>
              <input
                className={styles.input}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question…"
                aria-label="Your question"
              />
              <button type="submit" className={styles.sendBtn} disabled={sending || !input.trim()} aria-label="Send">
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
