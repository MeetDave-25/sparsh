'use client';

import { motion, useReducedMotion } from 'framer-motion';
import styles from './LivePreview.module.css';

/**
 * The piece being ordered, drawn live from whatever has been chosen so far.
 * Every option maps to something visible — colour tints the material, size
 * changes the silhouette, engraving writes real text onto the piece — so the
 * customer watches their own order take shape instead of filling in a form.
 */

const SPRING = { type: 'spring', stiffness: 170, damping: 22, mass: 0.8 } as const;

/** Named options from the form, resolved to something paintable. */
const WAX: Record<string, string> = {
  'Blush Pink': '#F3C3CE',
  'Ivory White': '#F6EEDF',
  'Sage Green': '#C3D3BC',
  Lilac: '#D4C6EC',
  Peach: '#F8CDAD',
  'Dusty Blue': '#B9CBDD',
  Gold: '#E6C675',
  Black: '#4A4248',
};

/** Roughly how a scent reads as colour, used for the glow above the wax. */
const SCENT_GLOW: Record<string, string> = {
  Rose: '#E8738F',
  Lavender: '#9B86D4',
  Vanilla: '#E8C98A',
  Jasmine: '#F0E3C2',
  Sandalwood: '#C08A54',
  Oud: '#8A5A3C',
  Eucalyptus: '#7FB393',
  Chamomile: '#EBD58E',
  Unscented: '#D8CFC4',
};

const SIZE_SCALE: Record<string, number> = {
  'Small (100g)': 0.74,
  'Medium (200g)': 0.87,
  'Large (400g)': 1,
  'Extra Large (600g)': 1.12,
};

const RESIN_PALETTE: Record<string, [string, string]> = {
  'Pink & Gold': ['#F2A9BE', '#E3B766'],
  'Blue & Silver': ['#9DBEDC', '#CBD5DC'],
  'Earth Tones': ['#C49A6C', '#8A6246'],
  'Pastel Rainbow': ['#F5B7C8', '#A9D8C8'],
  'Black & Gold': ['#3A3338', '#E0BC6A'],
  'White Marble': ['#F2EDE6', '#D6CCC0'],
};

const INCLUSION_COLOR: Record<string, string> = {
  'Dried Roses': '#C8566F',
  Lavender: '#8E79C6',
  'Mixed Wildflowers': '#D98A4F',
  "Baby's Breath": '#FBF6EC',
  'Gold Foil': '#E8C565',
  Butterflies: '#6FA8CE',
};

const METAL: Record<string, string> = {
  'Gold Plated': '#E0BC6A',
  'Silver Plated': '#CBD2D8',
  'Rose Gold Plated': '#E3A98F',
};

const STONE: Record<string, string> = {
  'Rose Quartz': '#F0BCC6',
  Amethyst: '#9B6FC4',
  'Clear Quartz': '#EAF0F2',
  'Green Aventurine': '#7DB58C',
  Labradorite: '#5E7C94',
  Pearl: '#F4EFE4',
  'No Stone': 'transparent',
};

export interface PreviewChoices {
  category: string | null;
  candleScent?: string;
  candleSize?: string;
  candleColor?: string;
  candleWick?: string;
  resinColor?: string;
  resinShape?: string;
  resinInclusions?: string;
  jewelryMetal?: string;
  jewelryStone?: string;
  jewelryEngraving?: string;
  clayForm?: string;
  clayFinish?: string;
  claySize?: string;
  concreteForm?: string;
  concreteFinish?: string;
  concreteTint?: string;
  pipeForm?: string;
  pipePalette?: string;
  craftItem?: string;
  craftAccent?: string;
  hamperSize?: string;
  hamperOccasion?: string;
}

const CLAY_FINISH: Record<string, string> = {
  'Raw Terracotta': '#C4714A',
  'Glazed Glossy': '#B8763F',
  'Matte Glaze': '#A8795C',
  'Hand-painted': '#CE8248',
};

const CLAY_SCALE: Record<string, number> = { Small: 0.76, Medium: 0.9, Large: 1.05 };

const CONCRETE_TINT: Record<string, string> = {
  Charcoal: '#6E6E73',
  Sage: '#93A98E',
  Terracotta: '#B98065',
  Blush: '#CBA3A3',
  Ochre: '#C0A05C',
};

const PIPE_PALETTE: Record<string, string[]> = {
  'Bright Rainbow': ['#E8453C', '#F2A93B', '#F2DE3B', '#53B96A', '#3B8DE8', '#8C55C9'],
  'Pastel Mix': ['#F6B8CB', '#FBD9A5', '#FCF3B6', '#B7E2C4', '#B3D4F0', '#CDBBEA'],
  'Sunset Warm': ['#F2663B', '#F28F3B', '#F2B33B', '#E8534F', '#C94F6B', '#F2A98F'],
  'Ocean Cool': ['#2F8FA0', '#4FB3C9', '#8ED4DE', '#3B6FA8', '#6FA8CE', '#A9DCE3'],
  'Monochrome Pink': ['#F7C6D6', '#F09BBA', '#E3719C', '#C94F7E', '#A83A63', '#FBE1EA'],
  'Forest Greens': ['#2F6B43', '#3F8A56', '#5FA86F', '#86C48E', '#B2DCAE', '#CFE9C6'],
};

const CRAFT_ACCENT: Record<string, string> = {
  'Pressed Flowers': '#C8566F',
  'Hand Lettering': '#6E4FA3',
  'Gold Foil': '#E0BC6A',
  Plain: '#C9BBA8',
};

const HAMPER_SCALE: Record<string, number> = { Petite: 0.76, Classic: 0.92, Grand: 1.08 };

const OCCASION_RIBBON: Record<string, string> = {
  Birthday: '#E8734F',
  Anniversary: '#C94F6B',
  Diwali: '#E8A33B',
  Wedding: '#D9A8B8',
  'Thank You': '#5FA86F',
  Housewarming: '#6E8FC9',
};

function Candle({ c, still }: { c: PreviewChoices; still: boolean }) {
  const wax = WAX[c.candleColor ?? ''] ?? '#EFE2D2';
  const glow = SCENT_GLOW[c.candleScent ?? ''] ?? '#E8C98A';
  const scale = SIZE_SCALE[c.candleSize ?? ''] ?? 0.87;
  const wooden = c.candleWick === 'Wooden Wick';
  // The flame only lights once the piece is actually specified.
  const lit = Boolean(c.candleScent && c.candleColor && c.candleSize);

  return (
    <motion.g animate={{ scale }} transition={SPRING} style={{ originX: '50%', originY: '100%' }}>
      {lit && (
        <motion.ellipse
          cx="100" cy="92" rx="54" ry="40" fill={glow} opacity={0.3}
          animate={still ? {} : { opacity: [0.22, 0.38, 0.22], rx: [50, 58, 50] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* wick */}
      <motion.rect
        x={wooden ? 96 : 98.6} y="96" width={wooden ? 8 : 2.8} height="22" rx="1"
        animate={{ fill: wooden ? '#8A5A33' : '#6B5B4B' }}
        transition={{ duration: 0.4 }}
      />

      {lit && (
        <motion.path
          d="M100 64 C 112 78, 110 90, 100 96 C 90 90, 88 78, 100 64 Z"
          fill={glow}
          animate={still ? { opacity: 1 } : { opacity: [0.85, 1, 0.85], scaleY: [1, 1.12, 1] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '100px', originY: '96px' }}
        />
      )}

      {/* wax body */}
      <motion.rect
        x="58" y="112" width="84" height="104" rx="8"
        animate={{ fill: wax }}
        transition={{ duration: 0.5 }}
      />
      <motion.ellipse cx="100" cy="112" rx="42" ry="9" animate={{ fill: wax }} transition={{ duration: 0.5 }} />
      <ellipse cx="100" cy="112" rx="42" ry="9" fill="#000" opacity="0.08" />

      {/* glass vessel */}
      <rect x="54" y="106" width="92" height="116" rx="10" fill="#fff" opacity="0.16" />
      <rect x="54" y="106" width="92" height="116" rx="10" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.5" />
      <rect x="62" y="118" width="7" height="92" rx="3.5" fill="#fff" opacity="0.3" />
    </motion.g>
  );
}

function Resin({ c }: { c: PreviewChoices }) {
  const [a, b] = RESIN_PALETTE[c.resinColor ?? ''] ?? ['#EADFD2', '#D3C3B2'];
  const fleck = INCLUSION_COLOR[c.resinInclusions ?? ''] ?? '#C8566F';
  const shape = c.resinShape ?? 'Round';

  const path =
    shape === 'Heart'
      ? 'M100 196 C 40 150, 40 104, 68 100 C 86 98, 97 112, 100 122 C 103 112, 114 98, 132 100 C 160 104, 160 150, 100 196 Z'
      : shape === 'Rectangle'
        ? 'M44 104 H156 V192 H44 Z'
        : shape === 'Hexagon'
          ? 'M100 92 L156 124 V180 L100 212 L44 180 V124 Z'
          : shape === 'Free Form (tray)'
            ? 'M48 128 C 58 100, 140 94, 158 124 C 172 148, 162 192, 128 198 C 92 204, 38 176, 48 128 Z'
            : 'M100 96 A 56 56 0 1 1 99.9 96 Z';

  return (
    <g>
      <defs>
        <linearGradient id="resinFill" x1="0" y1="0" x2="1" y2="1">
          <motion.stop offset="0%" animate={{ stopColor: a }} transition={{ duration: 0.5 }} />
          <motion.stop offset="100%" animate={{ stopColor: b }} transition={{ duration: 0.5 }} />
        </linearGradient>
      </defs>
      <motion.path
        key={shape}
        d={path}
        fill="url(#resinFill)"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={SPRING}
        style={{ originX: '100px', originY: '150px' }}
      />
      {c.resinInclusions &&
        [
          [78, 130], [120, 122], [96, 158], [132, 168], [66, 162], [110, 186],
        ].map(([x, y], i) => (
          <motion.circle
            key={`${c.resinInclusions}-${i}`}
            cx={x} cy={y} r={i % 2 ? 4.5 : 6.5}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.9, fill: fleck }}
            transition={{ ...SPRING, delay: i * 0.05 }}
          />
        ))}
      <path d={path} fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" />
    </g>
  );
}

function Jewelry({ c }: { c: PreviewChoices }) {
  const metal = METAL[c.jewelryMetal ?? ''] ?? '#D8C9A8';
  const stone = STONE[c.jewelryStone ?? ''] ?? 'transparent';

  return (
    <g>
      <motion.circle
        cx="100" cy="158" r="46" fill="none" strokeWidth="9"
        animate={{ stroke: metal }}
        transition={{ duration: 0.5 }}
      />
      {stone !== 'transparent' && (
        <motion.path
          key={c.jewelryStone}
          d="M100 76 L122 100 L100 130 L78 100 Z"
          initial={{ scale: 0, rotate: -25, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1, fill: stone }}
          transition={SPRING}
          style={{ originX: '100px', originY: '103px' }}
        />
      )}
      {c.jewelryEngraving && (
        <text x="100" y="166" textAnchor="middle" className={styles.engraving} fill={metal}>
          {c.jewelryEngraving.slice(0, 18)}
        </text>
      )}
    </g>
  );
}

function Clay({ c }: { c: PreviewChoices }) {
  const clay = CLAY_FINISH[c.clayFinish ?? ''] ?? '#C08A54';
  const scale = CLAY_SCALE[c.claySize ?? ''] ?? 0.9;
  const form = c.clayForm ?? 'Pinch Pot';
  const glossy = c.clayFinish === 'Glazed Glossy';

  const path =
    form === 'Coil Vase'
      ? 'M80 104 C 70 130, 64 170, 78 198 L 122 198 C 136 170, 130 130, 120 104 Z'
      : form === 'Planter'
        ? 'M68 112 L132 112 L122 200 L78 200 Z'
        : form === 'Mug / Cup Set'
          ? 'M72 112 H128 V196 H72 Z'
          : form === 'Nameplate'
            ? 'M50 130 H150 V186 H50 Z'
            : form === 'Trinket Dish'
              ? 'M56 156 C 56 132, 144 132, 144 156 C 144 186, 56 186, 56 156 Z'
              : 'M68 134 C 68 108, 132 108, 132 134 C 138 172, 124 200, 100 200 C 76 200, 62 172, 68 134 Z';

  return (
    <motion.g animate={{ scale }} transition={SPRING} style={{ originX: '50%', originY: '100%' }}>
      <motion.path key={form} d={path} initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1, fill: clay }} transition={SPRING} style={{ originX: '100px', originY: '160px' }} />
      {form === 'Mug / Cup Set' && (
        <path d="M128 132 C 152 132, 152 172, 128 172" fill="none" stroke={clay} strokeWidth="9" />
      )}
      {c.clayFinish === 'Hand-painted' &&
        [142, 158, 174].map((y) => <rect key={y} x="74" y={y} width="52" height="4" rx="2" fill="#F6EEDF" opacity="0.65" />)}
      {glossy && <ellipse cx="86" cy="140" rx="7" ry="20" fill="#fff" opacity="0.35" />}
      {c.clayForm === 'Nameplate' && (
        <text x="100" y="162" textAnchor="middle" className={styles.engraving} fill="#F6EEDF">Your name</text>
      )}
    </motion.g>
  );
}

function Concrete({ c }: { c: PreviewChoices }) {
  const tinted = c.concreteFinish === 'Oxide-Tinted';
  const base = tinted ? CONCRETE_TINT[c.concreteTint ?? ''] ?? '#9AA0A6' : '#9AA0A6';
  const form = c.concreteForm ?? 'Planter';

  const path =
    form === 'Coaster Set'
      ? 'M52 128 H132 V168 H52 Z'
      : form === 'Tray'
        ? 'M46 140 H154 V184 H46 Z'
        : form === 'Candle Holder'
          ? 'M80 120 H120 V196 H80 Z'
          : 'M66 116 L134 116 L124 198 L76 198 Z';

  return (
    <g>
      <motion.path key={form} d={path} initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1, fill: base }} transition={SPRING} style={{ originX: '100px', originY: '160px' }} />
      {form === 'Coaster Set' && (
        <>
          <rect x="62" y="118" width="80" height="40" rx="3" fill={base} opacity="0.85" />
          <rect x="72" y="108" width="80" height="40" rx="3" fill={base} />
        </>
      )}
      {c.concreteFinish === 'Marbled' && (
        <>
          <path d="M70 140 C 92 128, 110 156, 132 144" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="3" />
          <path d="M72 168 C 96 158, 112 180, 130 170" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="2" />
        </>
      )}
      {form === 'Candle Holder' && <rect x="97" y="96" width="6" height="26" rx="3" fill="#F6EEDF" />}
    </g>
  );
}

function PipeCleaner({ c }: { c: PreviewChoices }) {
  const palette = PIPE_PALETTE[c.pipePalette ?? ''] ?? PIPE_PALETTE['Bright Rainbow'];
  const form = c.pipeForm ?? 'Bouquet';
  const petals = form === 'Keychain' ? 3 : form === 'Animal Figure' ? 4 : 6;

  return (
    <g>
      {form === 'Bouquet' && <path d="M100 160 L100 206" stroke="#3F8A56" strokeWidth="5" strokeLinecap="round" />}
      {form === 'Nursery Mobile' && <path d="M48 104 H152" stroke="#B8926A" strokeWidth="5" strokeLinecap="round" />}

      {Array.from({ length: petals }).map((_, i) => {
        const angle = (i / petals) * Math.PI * 2;
        const cx = form === 'Nursery Mobile' ? 54 + i * 18.5 : 100 + Math.cos(angle) * 34;
        const cy = form === 'Nursery Mobile' ? 132 + (i % 2 ? 26 : 10) : 136 + Math.sin(angle) * 34;
        return (
          <motion.circle
            key={`${form}-${c.pipePalette}-${i}`}
            cx={cx} cy={cy} r={form === 'Nursery Mobile' ? 9 : 16}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, fill: palette[i % palette.length] }}
            transition={{ ...SPRING, delay: i * 0.06 }}
          />
        );
      })}
      {form === 'Nursery Mobile' &&
        Array.from({ length: petals }).map((_, i) => (
          <line key={`t-${i}`} x1={54 + i * 18.5} y1="104" x2={54 + i * 18.5} y2={132 + (i % 2 ? 26 : 10)} stroke="#D8C9A8" strokeWidth="1.5" />
        ))}
      {form === 'Keychain' && <circle cx="100" cy="92" r="11" fill="none" stroke="#CBD2D8" strokeWidth="4" />}
    </g>
  );
}

function Craft({ c }: { c: PreviewChoices }) {
  const accent = CRAFT_ACCENT[c.craftAccent ?? ''] ?? '#C9BBA8';
  const item = c.craftItem ?? 'Greeting Card';

  const path =
    item === 'Bookmark'
      ? 'M84 92 H116 V206 L100 192 L84 206 Z'
      : item === 'Journal'
        ? 'M60 96 H140 V204 H60 Z'
        : item === 'Gift Tag Set'
          ? 'M70 112 H130 V186 L100 200 L70 186 Z'
          : 'M58 104 H142 V196 H58 Z';

  return (
    <g>
      <motion.path key={item} d={path} initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={SPRING} fill="#FBF6EC" stroke="#E0D5C4" strokeWidth="1.5" style={{ originX: '100px', originY: '150px' }} />
      {item === 'Journal' && <rect x="60" y="96" width="10" height="108" fill={accent} opacity="0.8" />}
      {c.craftAccent === 'Pressed Flowers' &&
        [[88, 136], [112, 152], [96, 170]].map(([x, y], i) => (
          <motion.circle key={i} cx={x} cy={y} r="7" initial={{ scale: 0 }} animate={{ scale: 1, fill: accent }} transition={{ ...SPRING, delay: i * 0.07 }} />
        ))}
      {c.craftAccent === 'Hand Lettering' &&
        [140, 154, 168].map((y, i) => <rect key={y} x="74" y={y} width={i === 2 ? 30 : 52} height="3.5" rx="2" fill={accent} opacity="0.75" />)}
      {c.craftAccent === 'Gold Foil' && <path d="M74 150 L126 138 L126 146 L74 158 Z" fill={accent} />}
    </g>
  );
}

function Hamper({ c }: { c: PreviewChoices }) {
  const scale = HAMPER_SCALE[c.hamperSize ?? ''] ?? 0.92;
  const ribbon = OCCASION_RIBBON[c.hamperOccasion ?? ''] ?? '#C94F6B';

  return (
    <motion.g animate={{ scale }} transition={SPRING} style={{ originX: '50%', originY: '100%' }}>
      <rect x="54" y="126" width="92" height="76" rx="6" fill="#C9A06A" />
      <rect x="48" y="112" width="104" height="22" rx="5" fill="#DDB77F" />
      <motion.rect x="94" y="112" width="12" height="90" animate={{ fill: ribbon }} transition={{ duration: 0.4 }} />
      <motion.rect x="48" y="146" width="104" height="11" animate={{ fill: ribbon }} transition={{ duration: 0.4 }} />
      <motion.path d="M100 112 C 84 98, 72 108, 88 116 C 72 112, 76 98, 100 112 Z" animate={{ fill: ribbon }} transition={{ duration: 0.4 }} />
      <motion.path d="M100 112 C 116 98, 128 108, 112 116 C 128 112, 124 98, 100 112 Z" animate={{ fill: ribbon }} transition={{ duration: 0.4 }} />
    </motion.g>
  );
}

/** Anything without a bespoke drawing still gets its maker's colour and mark. */
function Generic({ emoji }: { emoji: string }) {
  return (
    <g>
      <circle cx="100" cy="150" r="62" fill="#fff" opacity="0.18" />
      <text x="100" y="150" textAnchor="middle" dominantBaseline="central" fontSize="64">
        {emoji}
      </text>
    </g>
  );
}

export default function LivePreview({ choices, accent }: { choices: PreviewChoices; accent: string }) {
  const reduce = useReducedMotion();
  const { category } = choices;

  const parts: Record<string, (string | undefined)[]> = {
    candles: [choices.candleSize, choices.candleScent, choices.candleColor],
    resin: [choices.resinShape, choices.resinColor, choices.resinInclusions],
    jewelry: [choices.jewelryMetal, choices.jewelryStone],
    clay: [choices.claySize, choices.clayForm, choices.clayFinish],
    concrete: [choices.concreteForm, choices.concreteFinish, choices.concreteTint],
    'pipe-cleaner': [choices.pipeForm, choices.pipePalette],
    crafts: [choices.craftItem, choices.craftAccent],
    hampers: [choices.hamperSize, choices.hamperOccasion],
  };
  const label = (parts[category ?? ''] ?? []).filter(Boolean).join(' · ');

  return (
    <aside className={styles.wrap} style={{ ['--accent' as string]: accent }} aria-live="polite">
      <p className={styles.eyebrow}>Your piece, so far</p>

      <div className={styles.stage}>
        <svg viewBox="0 0 200 240" className={styles.svg} role="img" aria-label={label || 'Your custom piece'}>
          {category === 'candles' && <Candle c={choices} still={!!reduce} />}
          {category === 'resin' && <Resin c={choices} />}
          {category === 'jewelry' && <Jewelry c={choices} />}
          {category === 'clay' && <Clay c={choices} />}
          {category === 'concrete' && <Concrete c={choices} />}
          {category === 'pipe-cleaner' && <PipeCleaner c={choices} />}
          {category === 'crafts' && <Craft c={choices} />}
          {category === 'hampers' && <Hamper c={choices} />}
          {!category && <Generic emoji="✨" />}
        </svg>
      </div>

      <p className={styles.caption}>
        {label || 'Pick your options and watch it come together.'}
      </p>
    </aside>
  );
}
