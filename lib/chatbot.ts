import { MASCOTS, CATEGORY_LIST } from './mascots';
import { whatsappLink } from './content/docs';
import type { FaqContent } from './content/docs';
import type { SiteSettings } from './content/docs';

/**
 * A small, rule-based help bot — not a connected LLM, by design. It only ever
 * says things pulled from this site's own FAQ, categories and contact info,
 * so it can't invent a price, a policy, or a product that doesn't exist.
 */

export type ChatLink = { label: string; href: string };
export type ChatReply = { answer: string; links: ChatLink[]; suggestions: string[] };

type KbEntry = { question: string; answer: string; links: ChatLink[]; keys: Set<string> };

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'am',
  'i', 'you', 'your', 'yours', 'we', 'our', 'it', 'its', 'they', 'them',
  'do', 'does', 'did', 'can', 'could', 'will', 'would', 'should', 'may', 'might',
  'how', 'what', 'where', 'when', 'which', 'who', 'why',
  'this', 'that', 'these', 'those', 'with', 'for', 'of', 'to', 'in', 'on', 'at',
  'about', 'please', 'tell', 'me', 'and', 'or', 'a', 'have', 'has', 'had',
  'if', 'so', 'just', 'get', 'got', 'any', 'some', 'there',
  'hi', 'hello', 'hey', 'namaste',
]);

/** First 4 letters of a word, so "shipping"/"ship" and "payment"/"payments" collapse to the same key. */
function keyOf(word: string): string {
  return word.length >= 4 ? word.slice(0, 4) : word;
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && w.length > 1 && !STOPWORDS.has(w));
}

function keySet(text: string): Set<string> {
  return new Set(tokens(text).map(keyOf));
}

function makeEntry(question: string, answer: string, links: ChatLink[] = []): KbEntry {
  return { question, answer, links, keys: keySet(question) };
}

/** Built fresh per request from this site's real content — never hand-maintained copy. */
export function buildKnowledgeBase(faq: FaqContent, site: SiteSettings): KbEntry[] {
  const entries: KbEntry[] = [];

  for (const group of faq.groups.items) {
    for (const { q, a } of group.questions) {
      entries.push(makeEntry(q, a));
    }
  }

  const categoryLine = CATEGORY_LIST.map((c) => `${c.emoji} ${c.label}`).join(', ');
  entries.push(
    makeEntry(
      'what do you sell products categories collection shop',
      `We make ${categoryLine}. Every piece is handmade to order.`,
      [{ label: 'Browse the shop', href: '/products' }]
    )
  );

  for (const m of MASCOTS) {
    entries.push(
      makeEntry(
        `who makes ${m.craft} ${m.categories.join(' ')} maker ${m.name}`,
        `${m.name} makes our ${m.craft.toLowerCase()} — ${m.tagline}`,
        [{ label: `Meet ${m.name}`, href: `/world/${m.id}` }]
      )
    );
  }

  entries.push(
    makeEntry(
      'custom order customize personalize personalise bespoke made to order request',
      'Tell us what you want on the Customize page — pick a category, describe it, and we reply with pricing and timeline over WhatsApp or email before you pay anything.',
      [{ label: 'Start a custom order', href: '/customize' }]
    ),
    makeEntry(
      'contact reach whatsapp email phone number talk speak human support agent',
      `Fastest way is WhatsApp at ${site.contact.phoneDisplay}, or email ${site.contact.email}.`,
      [
        { label: 'Chat on WhatsApp', href: whatsappLink(site.contact.whatsappNumber) },
        { label: 'Contact page', href: '/contact' },
      ]
    ),
    makeEntry(
      'track order status where is my order delivery tracking',
      "We don't have automated order tracking yet — message us on WhatsApp with your name and order details and we'll check on it.",
      [{ label: 'Message us on WhatsApp', href: whatsappLink(site.contact.whatsappNumber) }]
    ),
    makeEntry(
      'gallery photos pictures inspiration look lookbook',
      'The gallery has real photos of finished pieces, grouped by craft.',
      [{ label: 'Open the gallery', href: '/gallery' }]
    ),
    makeEntry(
      'blog journal story articles read',
      'The journal has care guides, gifting ideas and behind-the-scenes posts.',
      [{ label: 'Read the journal', href: '/blog' }]
    ),
    makeEntry(
      'about story who are you studio makers team',
      'We are a small studio of six makers, each with their own craft — candles, resin, clay, concrete, pipe-cleaner art and bespoke design.',
      [{ label: 'Our story', href: '/about' }]
    )
  );

  return entries;
}

const GREETINGS = /^(hi|hii+|hey+|hello+|yo|namaste|hola)\b/i;
const THANKS = /^(thanks?|thank you|thx|ty|great|cool|nice one|perfect)[!. ]*$/i;

export const DEFAULT_SUGGESTIONS = [
  'What do you sell?',
  'How does a custom order work?',
  'Shipping & delivery',
  'Payment methods',
];

export function answerQuestion(message: string, kb: KbEntry[], site: SiteSettings): ChatReply {
  const trimmed = message.trim();

  // Short-message-only: "hi" and "hello there" are greetings, but "hi, do you
  // ship to Kochi?" is a real question riding in on a greeting and should be
  // answered, not just waved back at.
  if (trimmed.split(/\s+/).length <= 3 && GREETINGS.test(trimmed)) {
    return {
      answer: "Namaste! Ask me about our products, custom orders, shipping, or anything else about the studio.",
      links: [],
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }
  if (THANKS.test(trimmed)) {
    return { answer: "You're welcome! Anything else I can help with?", links: [], suggestions: DEFAULT_SUGGESTIONS };
  }

  const queryKeys = keySet(trimmed);
  if (queryKeys.size === 0) {
    return {
      answer: "Could you say a bit more? You can ask about products, custom orders, shipping, or payments.",
      links: [],
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  let best: KbEntry | null = null;
  let bestScore = 0;
  for (const entry of kb) {
    let overlap = 0;
    for (const k of queryKeys) if (entry.keys.has(k)) overlap++;
    // Coverage against the smaller side, not always the KB entry's own
    // keyword count — "what do you sell" has one meaningful word ("sell"),
    // so scoring its match rate against a five-keyword KB entry rejected a
    // perfectly good, fully-covered match.
    const smaller = Math.min(queryKeys.size, entry.keys.size);
    const coverage = overlap / smaller;
    const score = overlap + coverage; // overlap count first, coverage as a tiebreaker
    // A single shared word is only trusted when the query itself is that one
    // word — otherwise a generic word like "work" lets "nice work" match
    // "How does the custom order process work?" with nothing else in common.
    const minOverlap = queryKeys.size === 1 ? 1 : 2;
    if (overlap >= minOverlap && coverage >= 0.5 && score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }

  if (best) {
    return { answer: best.answer, links: best.links, suggestions: [] };
  }

  return {
    answer: `I'm not sure about that one — message us directly on WhatsApp and we'll help.`,
    links: [{ label: 'Chat on WhatsApp', href: whatsappLink(site.contact.whatsappNumber) }],
    suggestions: DEFAULT_SUGGESTIONS,
  };
}
