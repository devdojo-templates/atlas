# Atlas — design system

## Atmosphere
The page opens into daylight. A photographed cirrus field sits behind the top
of every page and is dissolved into the canvas by a gradient, so the site
appears to emerge out of light rather than sit on a coloured band. Beneath it,
a warm sand ground and a fine film grain give the whole surface a printed
quality. Nothing shouts; the work carries the page, and one deep teal accent
appears just often enough to feel deliberate.

## Colors
| Token | Hex | Role |
|---|---|---|
| canvas | `#FAF8F5` | warm sand page ground |
| surface | `#FFFFFF` | cards and floating pills |
| raised | `#F5F0EA` | inset wells, code |
| ink | `#121110` | primary text and the primary button |
| muted | `#6B5E4D` | secondary text, meta, captions |
| faint | `#9A8A70` | decorative only — separators, list markers |
| line | `#EBE4D9` | hairlines and dividers |
| accent | `#0F5257` | deep teal — the live dot, link hover, button hover |
| accent-ink | `#FFFFFF` | text on accent |
| accent-lift | `#4FB3A5` | the accent's dark-surface twin (closing panel only) |

Every filled surface is **ink**, never accent — the primary button, the nav
pill, and a project's outcome pill are all black. The accent is a spice
reserved for dots, hover states, and focus rings; on a dark surface it is too
dark to read, so `accent-lift` stands in there. `faint` never carries body
text; it does not clear AA at small sizes.

## Typography
- Display: **DM Serif Display** — one weight only, always `font-normal`
  (`.font-display` pins `font-weight: 400`, so a weight utility on a display
  heading is silently ignored). Anything heavier is a synthesised bold. Used for h1, section headings,
  case-study and entry titles, and pull quotes.
- Text: **Instrument Sans** — body, UI, small headings, meta.
- Hero: `clamp(2.75rem, 6.5vw, 4.5rem)` / 1.06 / -0.02em. Serif needs less
  negative tracking than a grotesque; do not over-tighten it.
- Body: `text-lg` in prose, `text-base` in UI. Prose measure caps at 68ch.

## Spacing & radius
Content sits in `max-w-5xl` with `px-6`, and the navigation shares that
column so the bar lines up with the headline beneath it. Reading columns
(entry body, writing header) stay `max-w-3xl`. Sections are `py-20` on mobile,
`py-28`/`py-32` on desktop. Multi-column sections all use `gap-x-8`, so column
edges line up between stacked sections. Cards and panels are `rounded-3xl`;
pills and buttons are `rounded-full`.

## Components
The header is bare at the top of the page, frosts once content slides beneath
it, and **inverts over any section marked `data-invert-header`** (the dark
closing panel) — dark frost, light type, the ink pill trading places with the
canvas. Mark any new dark section the same way and the bar follows.

Cards are reserved for things you can click into — project covers. Sibling
content (stats, writing rows, services, tools) is separated by hairlines and
whitespace, never boxed. Buttons come in exactly two shapes: an ink pill and a
translucent outlined pill. Every interactive element carries hover, active,
and a visible `focus-visible` ring.

## Voice
First person. Short declaratives. Name the constraint and the outcome; never
reach for "powerful", "seamless", or "solutions". No exclamation marks.
Sentence case throughout.

## Anti-patterns
No eyebrow kickers introducing a heading. No 01/02/03 section numbering. No
gradient text. No cards inside cards. No emoji standing in for icons. No hard
offset shadows. A synthesised bold on the serif. Category and year on a
project are metadata in a meta row, not decorative labels.

## Tokens
```css
@theme {
    --color-canvas: #FAF8F5;
    --color-surface: #FFFFFF;
    --color-raised: #F5F0EA;
    --color-ink: #121110;
    --color-muted: #6B5E4D;
    --color-faint: #9A8A70;
    --color-line: #EBE4D9;
    --color-accent: #0F5257;
    --color-accent-ink: #FFFFFF;
    --color-accent-lift: #4FB3A5;

    --font-sans: "Instrument Sans", ui-sans-serif, system-ui, sans-serif;
    --font-display: "DM Serif Display", ui-serif, Georgia, serif;
}
```
