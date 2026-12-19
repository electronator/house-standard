# Foundations

Every value below exists in `tokens/tokens.json`. If a screen needs a value that is not here,
the answer is not a new value — it is the nearest one on the scale, or a change to this file.

## Colour

Two ladders, one set of roles. A screen is either a dark surface or a light surface; mixing
the two is the most common way a panel looks unfinished.

### Dark ladder (the designed surface)

| role | value | job |
|---|---|---|
| ground | `#0B0A08` | the page |
| surface | `#141210` | cards resting on the page |
| raised | `#1C1916` | menus, modals, sheets, sticky bars |
| well | `#0E0C0A` | inset: inputs, table header, code |
| hover | `#221E1A` | row and control hover |
| active | `#2A251F` | pressed / selected |
| line | `rgba(245,241,232,.10)` | hairline |
| line-strong | `rgba(245,241,232,.20)` | the one boundary that must read |
| ink | `#F5F1E8` | 16.6:1 on surface |
| ink-2 | `#CFC7B8` | 11.1:1 |
| ink-3 | `#A79E8C` | 7.0:1 |
| ink-4 | `#8A8274` | 4.9:1 — the lightest prose allowed |

In dark, depth is lightness plus hairline. A shadow on a resting card is a light-theme habit.

### Light ladder (admin panels)

| role | value | job |
|---|---|---|
| ground | `#F4F6FA` | the page |
| surface | `#FFFFFF` | cards |
| well | `#F7F8FB` | inset fields, table header |
| line | `#E2E8F0` | hairline |
| line-strong | `#CBD5E1` | boundary |
| ink | `#17202A` | 15.9:1 on white |
| ink-2 | `#334155` | 10.4:1 |
| ink-3 | `#5B6673` | 6.1:1 |
| ink-4 | `#64748B` | 4.8:1 — the lightest prose allowed |

### Accent: one family per product

Chosen from three, never mixed. Each family has four jobs, each with its own tested value: a
fill carries white text, a text colour carries itself, a line is a hairline, a soft is a
tinted well. Swapping one job's value for another's is how a link ends up at 3.1:1.

| family | fill | text on light | text on dark | soft (light / dark) |
|---|---|---|---|---|
| maroon | `#7B2448` | `#7B2448` | `#E3A7BF` | `#F7EAF0` / `#2A1620` |
| blue | `#0B6BCB` | `#0B6BCB` | `#79B8FF` | `#EAF2FB` / `#12233A` |
| green | `#0F7A54` | `#0B6344` | `#6FDDAE` | `#E7F6EF` / `#10241C` |

### Status

| role | light | dark | soft light | soft dark |
|---|---|---|---|---|
| success | `#15803D` | `#57D9A3` | `#E7F6EF` | `#0F2A20` |
| warn | `#A66A17` | `#F2C14E` | `#FFF7E8` | `#2B2312` |
| danger | `#B42336` | `#FF8A80` | `#FDECEE` | `#2E1614` |
| info | `#0B6BCB` | `#7FB4F5` | `#EAF2FB` | `#12233A` |

A status colour is never the only signal: it comes with a word. Green means nothing to a
colour-blind reader.

### Glass

Floating layers only — nav bar, sheet, modal, toast. Never the page ground, never a table,
never a field you type in. Fill is `rgba(28,25,22,.78)`, not 40%: blur is not contrast, and
text sits on at least 78% of a solid surface. At most two blurred layers on one screen;
`backdrop-filter` is expensive on a mid-range Android.

## Type

Family: `"Plex Arabic", system-ui, "Noto Sans Arabic", "Noto Kufi Arabic", Roboto, "Helvetica Neue", Tahoma, Arial, sans-serif`.

`Segoe UI` and `Tahoma` are not on Android. A stack that starts with them renders one way on
the build machine and another on the user's phone — that defect already cost us a font audit
across three pharmacy stylesheets.

| px | use |
|---|---|
| 12 | machine values only: ids, codes, hashes. Never Arabic prose. |
| 14 | dense meta in Latin only: a timestamp in a table, a unit in a chip. Never a sentence. |
| **16** | **body. the default. the Arabic prose floor.** |
| 18 | card title, list title, and the preferred floor for Arabic prose that is read |
| 21 | section title |
| 26 | page title |
| 32 | the one number that matters on the screen |
| 40 | display, rare, one per screen |

Weights 400 / 500 / 600 / 700. Body is **500**: a 400 Arabic at 16px on a dark surface loses
its thin strokes. Nothing at 14px or below goes under 500.

Leading: 1.35 tight (numbers, single-line controls), 1.55 snug (dense tables), **1.75 body** —
Arabic needs the air between a line and its dots. Tracking is **0**: letter-spacing breaks the
joins.

## Spacing

4px base: `4 8 12 16 20 24 32 40 56`. Every margin, padding and gap is one of these. A `7px`
or an `18px` is not a small difference; it is a screen that was never measured.

Centring with `margin: auto` invents a value. A 1200px frame on a 1440px viewport centred that
way is 120px of air on each side, and at 768px it was 96px; neither number is on the scale, and
neither was chosen by anyone. Centre with the layout instead — `justify-items` or
`justify-content` on the grid, or `place-items` — so the space between the frame and the content
is a consequence of the frame, not a leftover the browser computed.

## Shape

Radius `8` (chips, small controls), `12` (cards, inputs, buttons), `16` (sheets, modals),
`999` (pills). One radius per element class: a card at 14 beside a button at 10 reads as two
people's work.

Borders: `1px` hairline in `--line`; `1px` `--line-strong` for the one boundary that must
read; focus is a `2px` ring with `2px` offset in the accent text colour, never a colour change
alone.

## Elevation

`1` resting cards in light themes only · `2` menus, popovers · `3` modals and sheets. In dark:
none on resting elements, `3` on floating layers.

## Layout

- **390px is the floor.** Every screen is designed and checked at 390 first, then 768, then
  1440. A horizontal scrollbar at 390 is a defect, not a compromise.
- Touch target **44×44** minimum, including the drawer button, icon buttons and row actions.
- Sidebar `260px`, `240px` below `1100px`; drawer max `320px`; content max `1200px`.
- Breakpoints `390 / 768 / 1024 / 1440`.
- **A text region never ends mid-line.** The scroll area stops at a line boundary, or the text
  continues under the bar behind a fade; it does not clip a line through its glyphs. If the
  region ends early, the space it left is a bug, not a margin.
  *From:* the reader app, whose reading area clipped the last line at y=698 behind a 33px grey
  scrim and then left 81px of white above the toolbar — the space was there, the line was lost.
- A screen that is not the app shell — sign-in, error, print, a public share page — must reset
  the shell's placement on its own `header`, `main` and `footer` (`grid-area: auto`, `margin: 0`).
  The shell puts them in named grid areas; without the reset they land wherever the empty areas
  of the page's own grid happen to be, and the bar ends up at the bottom and the footer at the
  top while the check still reports a clean screen.

## Icons

One family, one weight: 20px in dense rows, 24px in navigation. Outline only; a filled icon is
an active state, not a different icon. Never mix an emoji, an SVG and a text glyph (▦, ◉, ✉)
in the same navigation — that is what makes a menu look like a placeholder.
