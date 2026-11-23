/**
 * The six makers of SpArsh. Each one owns a craft, a colour world and the
 * product categories that belong to it — the homepage is a hall where you pick
 * one, and /world/[id] is that maker's own little site.
 */

export interface MascotPalette {
  /** The page canvas: a warm, bright tint of the maker's hue. */
  wash: string;
  /** A light, slightly deeper tint — the giant word, and alternating bands. */
  tint: string;
  /** A soft mid tone, for cards and panels. */
  soft: string;
  /** The maker's hue at full saturation: accents, numerals, prices. */
  base: string;
  /** A dark, readable shade of the hue: headings and button text. */
  deep: string;
  /** Near-white, used on the few dark accents (buttons, badges). */
  ink: string;
  /** The saturated hue of the glow behind the maker. */
  glow: string;
}

export interface StoryStep {
  title: string;
  body: string;
}

export interface Mascot {
  id: string;
  name: string;
  species: string;
  emoji: string;
  /** The craft, as a short label: "Candle Art". */
  craft: string;
  /** Short, printable version of the craft for the giant background word. */
  word: string;
  /** Hero headline, the maker talking about their work. */
  headline: string;
  /** One line under the name in the hall. */
  tagline: string;
  /** Hero paragraph, first person. */
  intro: string;
  /** Product categories that land in this world. */
  categories: string[];
  palette: MascotPalette;
  /** Three steps of how the craft is made. */
  story: StoryStep[];
  /** What the custom-order block says, in the maker's voice. */
  invite: { title: string; body: string; cta: string };
  /** Shown when the world has no products yet. */
  empty: { title: string; body: string };
  /** Things the mascot says in the hall when you hover it. */
  lines: string[];
}

export const MASCOTS: Mascot[] = [
  {
    id: 'sparky',
    name: 'Sparky',
    species: 'Red Panda',
    emoji: '🔥',
    craft: 'Resin Art',
    word: 'RESIN',
    headline: 'I pour light into things that keep it.',
    tagline: 'Resin art & the whole SpArsh story',
    intro:
      'I am Sparky, and I work in resin — the slow, stubborn, gloriously unpredictable kind. Gold leaf, dried flowers, ocean pours, geode slabs. Everything here was liquid once, and set while somebody watched.',
    categories: ['resin', 'jewelry', 'hampers'],
    palette: {
      wash: '#FFE2BE',
      tint: '#FFC98C',
      soft: '#FFD7A8',
      base: '#E8792A',
      deep: '#7A3A10',
      ink: '#FFFBF5',
      glow: '#FF9A4D',
    },
    story: [
      {
        title: 'Mix by feel',
        body: 'Resin and hardener, weighed to the gram, stirred slow so no air gets invited. Rush this part and the piece remembers it forever.',
      },
      {
        title: 'Pour the colour',
        body: 'Pigments, mica, gold leaf, real petals. I tilt and breathe and let the colours find their own edges — no two pours have ever matched.',
      },
      {
        title: 'Wait, then polish',
        body: 'Seventy-two hours of doing absolutely nothing, then sanding through every grit until it goes from cloudy to glass.',
      },
    ],
    invite: {
      title: 'Bring me something to set in resin',
      body: 'Your wedding flowers. Your grandmother\'s earrings. The ticket from the day that mattered. I will build a piece around it and it will outlive all of us.',
      cta: 'Tell Sparky your idea',
    },
    empty: {
      title: 'The pour is still curing',
      body: 'Nothing is listed here yet — but resin is made to order anyway. Tell me what you want and we will start it this week.',
    },
    lines: ['Still tacky, do not touch 🔥', 'Gold leaf makes everything better', 'I have been waiting 72 hours'],
  },
  {
    id: 'sparshy',
    name: 'Sparshy',
    species: 'Red Panda',
    emoji: '🕯️',
    craft: 'Candle Art',
    word: 'CANDLES',
    headline: 'Every candle here was poured by hand, warm.',
    tagline: 'Soy candles, hand-poured in small batches',
    intro:
      'I am Sparshy. I melt soy wax at exactly the right temperature, fold in the scent while it is still warm, and pour. Rose, lavender, sandalwood, oud. Forty hours of burn in every jar, and not one of them made by a machine.',
    categories: ['candles'],
    palette: {
      wash: '#FFD3DD',
      tint: '#FFB0C4',
      soft: '#FFC2D0',
      base: '#E85C85',
      deep: '#7A2740',
      ink: '#FFFBFB',
      glow: '#FF7FA0',
    },
    story: [
      {
        title: 'Melt the soy',
        body: 'One hundred percent natural soy wax, never paraffin, brought up gently to 75°C. Too hot and the scent burns off before it ever reaches you.',
      },
      {
        title: 'Fold in the scent',
        body: 'Essential oils stirred in at the exact moment the wax starts to turn. Real rose petals and lavender buds go in by hand, one jar at a time.',
      },
      {
        title: 'Cure for two weeks',
        body: 'The hardest part. A candle poured today smells like nothing much — give it fourteen days and the whole room changes when you light it.',
      },
    ],
    invite: {
      title: 'A candle that smells like your memory',
      body: 'Your wedding scent, your mother\'s garden, the first rain. Pick the fragrance, the colour, the words on the label — I will pour it for you.',
      cta: 'Design a candle with Sparshy',
    },
    empty: {
      title: 'Still curing on the shelf',
      body: 'This batch is not ready to be listed yet. Tell me the scent you are after and I will pour it fresh.',
    },
    lines: ['Smell this one 🕯️', 'Two weeks of curing, worth it', 'Rose or sandalwood?'],
  },
  {
    id: 'rusty',
    name: 'Rusty',
    species: 'Raccoon',
    emoji: '🏺',
    craft: 'Clay Art',
    word: 'CLAY',
    headline: 'Mud, hands, fire. Nothing has changed in 5,000 years.',
    tagline: 'Hand-built clay & terracotta',
    intro:
      'I am Rusty, and I work the oldest craft there is. Pinch pots, coil vases, hand-painted terracotta, little clay things that fit in your palm. Everything begins as a lump of wet earth and ends up holding something.',
    categories: ['clay', 'crafts'],
    palette: {
      wash: '#FAD4B4',
      tint: '#EFB47C',
      soft: '#F4C495',
      base: '#C96E35',
      deep: '#6E3414',
      ink: '#FFFAF4',
      glow: '#E08A4C',
    },
    story: [
      {
        title: 'Wedge the clay',
        body: 'Kneading the air out, the way you would bread. Leave a single bubble in there and the kiln will find it and break the piece in half.',
      },
      {
        title: 'Build it slow',
        body: 'Coiled, pinched, or thrown — no moulds. The slight wobble you can feel on the rim is the proof a person made it.',
      },
      {
        title: 'Fire and glaze',
        body: 'Bisque fired, glazed by hand, fired again at over 1,000°C. The kiln always has an opinion about the final colour.',
      },
    ],
    invite: {
      title: 'Tell me what you need it to hold',
      body: 'A planter for the balcony, a set of cups that actually fit your hands, a nameplate for a new front door. Describe it and I will build it from scratch.',
      cta: 'Commission Rusty',
    },
    empty: {
      title: 'Everything is in the kiln',
      body: 'No pieces listed just yet. Clay work is made to order anyway — tell me what you have in mind.',
    },
    lines: ['Careful, still wet 🏺', 'The kiln decides, not me', 'Wedge it properly'],
  },
  {
    id: 'pebble',
    name: 'Pebble',
    species: 'Otter',
    emoji: '🪨',
    craft: 'Concrete Art',
    word: 'CONCRETE',
    headline: 'Soft things, made out of the hardest stuff we have.',
    tagline: 'Cast concrete homeware & planters',
    intro:
      'I am Pebble. I cast concrete — planters, coasters, trays, candle holders, little brutalist things for people who like their homes calm. Raw grey, marbled, or tinted with oxide. Heavy in the hand, exactly as intended.',
    categories: ['concrete'],
    palette: {
      wash: '#C9EEDA',
      tint: '#9FE0BE',
      soft: '#B6E7CC',
      base: '#4F9B72',
      deep: '#1F4A32',
      ink: '#FBFFFC',
      glow: '#6FC098',
    },
    story: [
      {
        title: 'Mix and tint',
        body: 'Fine-grain cement, water measured to the millilitre, oxide pigment swirled in just enough to marble but not enough to blend.',
      },
      {
        title: 'Cast and tap',
        body: 'Poured into silicone moulds, then tapped on the table for a full minute to shake every bubble to the surface. This is the whole trick.',
      },
      {
        title: 'Cure and sand',
        body: 'Twenty-four hours to demould, seven days to reach full strength, then wet-sanded until the surface feels like river stone.',
      },
    ],
    invite: {
      title: 'Concrete, in your colour and your size',
      body: 'Matching planters for a balcony, coasters in your brand colours, a tray sized to the exact corner of your table. I cast to order.',
      cta: 'Ask Pebble for a cast',
    },
    empty: {
      title: 'Curing — seven more days',
      body: 'This world is new and nothing is listed yet. But every cast is made to order, so tell me the size and the colour and we will start.',
    },
    lines: ['Still curing 🪨', 'Heavier than it looks', 'Tap out the bubbles'],
  },
  {
    id: 'olly',
    name: 'Olly',
    species: 'Owl',
    emoji: '🦉',
    craft: 'Design & Customisation',
    word: 'DESIGN',
    headline: 'Tell me the occasion. I will draw the rest.',
    tagline: 'Bespoke design & personalisation',
    intro:
      'I am Olly, and I do not make one craft — I make yours. Names, dates, monograms, hand-lettered quotes, full gift hampers designed around one person. Bring me the brief and I will take it to whichever of the others should build it.',
    categories: ['custom', 'stationery'],
    palette: {
      wash: '#DBD0FB',
      tint: '#BAA7F3',
      soft: '#CBBAF7',
      base: '#6E5CD6',
      deep: '#352A75',
      ink: '#FBFAFF',
      glow: '#8E7AED',
    },
    story: [
      {
        title: 'The brief',
        body: 'Who is it for, what is the occasion, what do they already love. Three questions, and most of the design decides itself.',
      },
      {
        title: 'The sketch',
        body: 'You get a mock-up before anything is made — colours, layout, lettering. We change it as many times as it takes.',
      },
      {
        title: 'Handed to the maker',
        body: 'Then it goes to Sparshy, Rusty, Pebble, Sparky or Coily, whoever the piece belongs to. I stay on it until it ships.',
      },
    ],
    invite: {
      title: 'Start with a conversation',
      body: 'Weddings, corporate gifting, a birthday for someone impossible to shop for. Send me the brief and you will have a sketch back within a day.',
      cta: 'Brief Olly',
    },
    empty: {
      title: 'Nothing off the shelf here',
      body: 'This world is custom work only, by design. Every piece starts as a conversation and a sketch.',
    },
    lines: ['What is the occasion? 🦉', 'Send me a brief', 'I will sketch it first'],
  },
  {
    id: 'coily',
    name: 'Coily',
    species: 'Squirrel',
    emoji: '🌈',
    craft: 'Pipe Cleaner Art',
    word: 'PIPE ART',
    headline: 'The silliest craft in the studio, done seriously.',
    tagline: 'Pipe cleaner bouquets, toys & decor',
    intro:
      'I am Coily and I am made of pipe cleaners, which should tell you everything. Bouquets that never wilt, keychains, nursery mobiles, whole little animals. Bright, soft, impossible to break, and genuinely good at making people laugh.',
    categories: ['pipe-cleaner'],
    palette: {
      wash: '#FACBEB',
      tint: '#EE9FDD',
      soft: '#F4B8E6',
      base: '#C94FA6',
      deep: '#6B2359',
      ink: '#FFFAFE',
      glow: '#E66FC2',
    },
    story: [
      {
        title: 'Pick the palette',
        body: 'This is the fun part and I take it far too seriously. Six colours, maybe eight, laid out before a single stem gets twisted.',
      },
      {
        title: 'Twist and shape',
        body: 'Every petal wound around a dowel, every stem reinforced with wire so it holds its shape for years instead of weeks.',
      },
      {
        title: 'Fluff it out',
        body: 'The last hour is just combing and fluffing until the thing stops looking like craft supplies and starts looking alive.',
      },
    ],
    invite: {
      title: 'A bouquet that never dies',
      body: 'Pick the flowers, pick the colours, tell me who it is for. Perfect for people with allergies, tiny flats, or a sense of humour.',
      cta: 'Order from Coily',
    },
    empty: {
      title: 'Still twisting',
      body: 'Nothing listed here yet. Everything I make is built to order anyway — tell me the colours and I will start.',
    },
    lines: ['It never wilts 🌈', 'Pick six colours', 'Fluff it more'],
  },
];

export function getMascot(id: string): Mascot | undefined {
  return MASCOTS.find((m) => m.id === id);
}

/** The maker a product category belongs to, e.g. "candles" -> Sparshy. */
export function mascotForCategory(category: string): Mascot | undefined {
  const key = category.trim().toLowerCase();
  return MASCOTS.find((m) => m.categories.includes(key));
}

/** Every category the shop knows about, as "category — Maker (Craft)" for admin. */
export const CATEGORY_OPTIONS = MASCOTS.flatMap((m) =>
  m.categories.map((category) => ({ category, mascot: m.name, craft: m.craft })),
);

/**
 * How each category is shown wherever it is listed — shop filters, the custom
 * order form, anywhere else. A category needs its own mark: borrowing the
 * maker's emoji made resin, jewellery and hampers all read as the same 🔥,
 * because all three are Sparky's.
 */
export const CATEGORY_META: Record<string, { label: string; emoji: string }> = {
  candles: { label: 'Candles', emoji: '🕯️' },
  resin: { label: 'Resin Art', emoji: '🌸' },
  jewelry: { label: 'Jewellery', emoji: '💎' },
  hampers: { label: 'Gift Hampers', emoji: '🎁' },
  clay: { label: 'Clay Art', emoji: '🏺' },
  crafts: { label: 'Stationery & Crafts', emoji: '✉️' },
  concrete: { label: 'Concrete Art', emoji: '🪨' },
  custom: { label: 'Custom Design', emoji: '✏️' },
  stationery: { label: 'Stationery', emoji: '📓' },
  'pipe-cleaner': { label: 'Pipe Cleaner Art', emoji: '🌈' },
};

/** Every category the shop knows about, in maker order, ready to render. */
export const CATEGORY_LIST = MASCOTS.flatMap((m) =>
  m.categories.map((id) => ({
    id,
    label: CATEGORY_META[id]?.label ?? id,
    emoji: CATEGORY_META[id]?.emoji ?? '✨',
  })),
);

/** The mascot's palette as CSS custom properties for a world's root element. */
export function paletteStyle(m: Mascot): Record<string, string> {
  const { palette: p } = m;
  return {
    '--w-wash': p.wash,
    '--w-tint': p.tint,
    '--w-soft': p.soft,
    '--w-base': p.base,
    '--w-deep': p.deep,
    '--w-ink': p.ink,
    '--w-glow': p.glow,
  };
}
