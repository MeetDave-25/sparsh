---
name: design-taste
description: Design taste and conventions for the Sparsh Divine Art Studio site — color system, motion, typography, layout motifs, and known footguns. Use this whenever building, restyling, or reviewing ANY page or component on this site, even if the request only mentions a feature or a bug fix and doesn't say "design" or "style" explicitly. Especially load this before writing CSS, choosing colors, adding animation, or touching any file under app/ or components/.
---

# Design taste for Sparsh Divine Art Studio

This site earned its current look through a lot of trial, reference-matching, and bug-hunting across many pages. This skill exists so that taste and those lessons persist — so every new page looks like it belongs on this site, not like a generic AI-generated template bolted on.

The test for "does this look right": would it look at home next to the Mascot Hall homepage and the Our Story page, or does it look like it wandered in from a different, blander project? If in doubt, go open `components/hall/LandingHero.tsx`, `components/hall/LandingSections.tsx`, or `components/story/StoryHero.tsx` and match their texture, not just their hex codes.

## Color: every page gets its own identity, pulled from a maker

The six makers in `lib/mascots.ts` (`MASCOTS` array) each carry a full palette (`palette.wash/tint/soft/base/deep/ink/glow`) and `paletteStyle(mascot)` turns that into CSS custom properties (`--w-wash`, `--w-base`, etc.) you apply as inline style on a section root and consume via `var(--w-*)` in its CSS module.

**The rule: don't reuse one global palette everywhere.** Early in this project every new page defaulted to the same blush-pink/maroon combo (`#f3cdc8` / `#902020`) that was built for the Story page specifically, and the whole site started looking like one repeated template. The fix going forward:

- If a page/section naturally ties to one maker's craft (a product category, a custom-order flow for a chosen maker, a journal post about clay), use THAT maker's palette.
- If a page spans all six makers (a shop listing, a gallery), let the *individual items* carry their maker's color while the page chrome itself stays a neutral warm cream/gold so the colors underneath can pop instead of competing with the frame.
- If a page has no natural maker tie (contact, a generic utility page), deliberately assign it one maker's palette as its own signature rather than defaulting to blush/maroon — pick whichever maker's personality actually fits the page's job (e.g. Olly = design/customization, Pebble = grounded/calm, Coily = playful).
- Never invent a new ad-hoc hex palette from scratch. Pull from an existing mascot or the shared tokens already defined in `app/globals.css` / `components/hall/*.module.css`.

## Typography

- `var(--font-display)` (Anton) — big, bold, condensed, uppercase headlines and ghost-text. This is the site's loud voice. Don't use it for body copy or anywhere readability matters.
- `var(--font-serif)` (Cormorant) — quotes, taglines, anything that should feel warm and handwritten-adjacent.
- `var(--font-sans)` (Jost/DM Sans) — body copy, labels, buttons, UI chrome.
- Long-form reading content (blog posts, product descriptions) stays in serif/sans at generous line-height (1.6–1.8). Save Anton for things meant to be glanced at, not read paragraph by paragraph.

## Motion

- Framer Motion throughout. Entrances use spring transitions (`type: 'spring', stiffness: ~170, damping: ~22-24, mass: ~0.8`) — this gives the slightly bouncy, handmade feel already established; don't switch to linear/ease tweens without a reason.
- `AnimatePresence` with `mode="popLayout"` or `mode="wait"` for content that swaps (testimonial decks, interview carousels).
- Always read `useReducedMotion()` and gate custom animation/CSS keyframes behind `prefers-reduced-motion: reduce` — every section built so far does this; a new one that skips it is a regression.
- Motion should feel purposeful, not decorative. A mascot that tracks the cursor, a card that lands with a little overshoot, a ribbon that curves — yes. A generic fade-up on every single element because it's there — no, that's the generic-template look this skill is trying to avoid.

## Layout motifs already established — reuse them, don't reinvent

- **Pinned-scroll storytelling**: tall wrapper `div` (`height: calc(N * Xsvh)`) containing a `position: sticky; top: 0; height: 100svh` inner stage, with progress read via `requestAnimationFrame` + scroll/resize listeners against `el.getBoundingClientRect().top`. Used in `MascotHall`, the testimonial deck, `WorldFeature`. This is the site's signature "scrollytelling" pattern — prefer it over a plain scroll-triggered fade when a section is meant to feel like an unfolding story.
- **Saturated "flavour panels"**: solid mascot-colored background, giant translucent ghost-text of a word behind the subject, circular badges, bold condensed type. This is how maker/craft sections read as distinct little worlds.
- **Polaroid + speech-bubble**: a maker's photo in a tilted white polaroid frame with a craft-colored tag, paired with a quote bubble in their own voice (their real line from `lib/mascots.ts`, never invented copy). Established on the Story page; reuse this instead of generic "meet the team" cards.
- **`data-nav="light"` / `data-nav="dark"`**: every full-bleed section sets this so the floating navbar knows whether to render light or dark text over it. Don't forget it on a new section — the navbar will pick the wrong contrast otherwise.

## Never invent content

Every quote, headline, and product detail used anywhere on this site comes from real data — `lib/mascots.ts` for maker voice, the admin-editable content docs (`lib/content/docs.ts`, `lib/homeContent.ts`) for page copy, real product fields for feature highlights (see `lib/featureHighlights.ts` — it derives highlights only from fields that actually exist on the product, never fabricated marketing copy). When building a new section, find the real data source first. If there genuinely isn't one, that's a sign to ask rather than invent placeholder copy that will need to be replaced later.

## Known footguns (hard-won — check for these before shipping)

These are real bugs this project hit, each one invisible until tested properly:

1. **A flex child with no explicit size floor can collapse or overflow silently.** A `display: -webkit-box; -webkit-line-clamp: 3` element inside a `display: flex; flex-direction: column` parent can collapse to zero height on Safari/iOS with no warning on desktop Chrome — add `flex-shrink: 0` and a `min-height` floor. Similarly, text meant to wrap inside a flex item needs `min-width: 0` or it will overflow its container instead of wrapping, because flex items default to `min-width: auto`.
2. **`overflow: hidden` set "just in case" on a section can clip content vertically, not just the thing you meant to contain.** If you only need to stop something bleeding horizontally (a mascot image, a decorative element), check whether `overflow-x: clip` on an ancestor (`main`/`body` already do this sitewide) already covers it before adding `overflow: hidden` to the section itself — it can silently crop a sibling element's top or bottom if the section's content ever grows taller than its fixed height.
3. **Every section needs its own explicit background color.** The site's default `body` background (`--color-bg`) is a near-black maroon outside of the `.lux`-wrapped legacy pages. A new section with no background set will render on top of that dark color, not white or transparent-as-in-invisible — this has caused entire sections to look like broken/unstyled black boxes.
4. **`clamp()` font sizes need checking against real narrow viewports, not just designed-for breakpoints.** A `vw`-based preferred value that looks fine at 1440px can be proportionally too large for a ~20+ character headline at 390px and overflow rather than wrap — verify at an actual ~375-390px width, not just by eye at desktop size.
5. **Headless Chrome's `--window-size` launch flag does not reliably set the actual viewport/`window.innerWidth`** in this environment's bundled Chromium — it can silently render at a different width than requested. Use CDP's `Emulation.setDeviceMetricsOverride({ width, height, deviceScaleFactor, mobile: true })` after the page target connects, and confirm with `window.innerWidth` before trusting any mobile screenshot or measurement.
6. **Lenis smooth-scroll (active site-wide) intercepts programmatic `window.scrollTo()`**, making instant scrolls unreliable for testing pinned/scroll-driven sections. Drive real scroll via CDP `Input.dispatchMouseEvent` with `type: 'mouseWheel'` instead when verifying scroll-linked behavior.

## Verification checklist before calling any UI change done

1. `npx tsc --noEmit` — clean.
2. `npx eslint <files touched>` — clean.
3. `npm run build` — succeeds, and check the specific route you changed appears in the route list without errors.
4. Real screenshots via CDP (raw WebSocket — this project has no Playwright/Puppeteer npm package, only a bundled Chromium binary) at both a desktop width (~1440px) and a true mobile width (~390px, verified via `Emulation.setDeviceMetricsOverride`, not just a launch flag) — actually look at them, don't assume from code review alone.
5. If the component is interactive (a form, a carousel, a filter), actually drive it via CDP clicks/typing and confirm the end state, not just the first render.
