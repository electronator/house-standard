# Components

Shapes, sizes and states. Each one is described by the numbers that make it, not by an
adjective. Colours are roles from `foundations.md`.

## Button

- Height 44px minimum, padding `12px 16px`, radius 12, font 16/600.
- **One primary per view.** Primary = accent fill, white text. Secondary = surface with
  `--line-strong` border, ink text. Tertiary = text only, accent text colour.
- The more consequential action is never the quieter one. If "publish now" and "schedule"
  sit together, the one that cannot be undone takes the fill.
- Disabled: 40% opacity, no hover, cursor default. Never a lighter shade of the fill — that
  reads as a different button.
- Icon buttons: 44×44, 20px icon, `aria-label` always.
- Loading: the label stays, a 16px spinner replaces the icon, the button is disabled and
  keeps its width. A button that shrinks to a spinner moves the whole row.

## Card

- Surface colour, 1px `--line` border, radius 12, padding 16 (24 for a page-level card).
- A card holds one idea: a title, one number or one action. A card with three actions and no
  title is a table row that lost its table.
- Title 18/600, body 16/500 `--ink-2`, meta 14 `--ink-4` (Latin only).
- No shadow in dark. In light, elevation 1 only if the card floats.
- Cards in a grid share one height rule: either all stretch, or all hug their content. A row
  of five plus a sixth orphan on its own line is a grid that was never given a column count.

## Field

- Height 44, padding `10px 12px`, radius 12, border `1px --line-strong`, background `--well`.
- **The label sits outside the field, above it**, 14–16px `--ink-3`, and stays there when the
  field has a value. A placeholder is not a label: once someone types, a form with in-field
  labels has no field names at all.
- Help text under the field, 14px `--ink-4`, one line. A paragraph under every field is a
  specification, not a form.
- Focus: 2px accent ring, 2px offset. Error: `--danger` border plus a 14px message under the
  field — never colour alone.
- Selects are ours, not the browser's: same height, same radius, our chevron. A native select
  next to a styled input is the clearest "we did not design this" tell on a page.
- Dates: never `mm/dd/yyyy`. One date component, Arabic month names, day before month.
- Timezones: never show `Etc/UTC` to a person. Show the city and the offset, or nothing.

## Table

- Header 14/600 `--ink-4`, row 16/500, row height 44, hairline between rows, no vertical
  rules. Numbers align on the end edge; text aligns on the start edge.
- Money in a table carries its currency in the header ("المبلغ (ج.م)") or on every cell —
  never a bare number in a column whose header scrolled away.
- A table with no rows is an empty state, not an empty table.
- On 390 a table either becomes a stack of rows (label above value) or scrolls inside its own
  container. The page never scrolls sideways.

## Navigation

**The navigation is a sidebar. Always. In every panel, on every screen, at every width.**

Not a row of tabs across the top, not a strip under the header, not a set of links in the
header. A horizontal row of destinations is a violation in its own right — not a layout
compromise that only breaks on a phone. It was reported once as "collapses to five lines at
390" and that was the wrong diagnosis: it should never have been horizontal in the first
place. The owner has said this more than once; it is a hard rule, and `check.mjs` fails a page
whose primary navigation is a row (`nav-horizontal`).

- **Sidebar**, right edge in Arabic, left in English: 260px, 240px below 1100px. Rows 44px,
  labels 16px, active row = 12% accent tint plus a 4px marker on the inline-start edge.
- **Below 900px** the sidebar becomes a drawer that slides in from the same edge, opened by a
  44×44 button in the header. Never a scrolling tab strip, never a wrapped row.
- **One navigation.** A second control that repeats the same destinations — a dropdown that
  shows the current section, a duplicated tab row — is a defect even when both work.
- **The top bar holds the product name, the account, search, and the language or theme
  switch. It never holds destinations.**
- Groups of more than eight items get named sections; a flat list of seventeen is a wall, not
  a menu.
- The current page is named by the page title as well as the highlighted row: a highlighted
  row alone tells a returning reader nothing on a screen they have not scrolled.
- Drawer behaviour: scrim, close control, Escape, focus moves in and returns to the button.
  Closed, it is not in the accessibility tree; its items stay in the DOM.
- **On a phone the drawer is a vertical sheet** from the same edge, opened by one 44×44 control,
  rows 44px, closed by a tap outside it. A bottom bar may carry actions — previous, next,
  bookmark — and never destinations. The line is not the width of the bar; it is what sits in
  it: actions are a row, destinations are a menu.
  *From:* the reader app, whose 50px bottom bar held previous/next, a bookmark and a download
  beside «contents» and «settings» — two destinations in a row of six.

## Splash

- The splash carries the product name at 24px or more and nothing else: no tagline, no spinner,
  no version. It exists to answer "what is this" for the one second before anything else can.
  A mark alone answers it only if the mark is the name.
- Background and mark come from the palette. A splash in a colour that appears nowhere else is
  a second brand.
  *From:* a reader app whose splash was a 58×88 tan glyph on a lilac-white ground, with no word
  on the screen at all.

## Badge and pill

- Height 24, padding `2px 10px`, radius 999, 14/600.
- A badge is a status with a word in it. Colour plus word, never colour alone.
- At most two badges on a row. A third means the row is a list.

## States

Every screen that loads data has four states, and all four are designed:

- **Empty** — says what would be here and the one action that fills it. «لا توجد بيانات» in
  12px grey is not an empty state; it is an unanswered question.
- **Loading** — skeletons that match the final layout, or one 16px spinner in the region that
  is loading. Never a blank page, never a full-page spinner over content that is already there.
- **Error** — what failed, in one sentence, and the retry. The technical cause goes to the
  console, not to the publisher.
- **Not measured** — for our own tooling: a page that failed to render reports "not measured",
  never "0 findings".


## Lists: the four states, with an example each

A list is where a product is judged, because it is what a person opens every day. Both the
ride app and the nashr panel shipped list defects this week, and all three were state
defects rather than layout ones.

**Empty.** The list is empty because nothing exists yet, and the screen says so in a sentence
and offers the one action that fills it. Not «لا توجد بيانات».

```html
<div class="empty">
  <p>لم تنشر شيئًا بعد. أول منشور يظهر هنا بعد جدولته.</p>
  <button class="btn">اكتب أول منشور</button>
</div>
```
Never an empty table with headers, never a bare «0», never a blank card.

**Loading.** The skeleton matches the row it will become — same height, same column widths —
so the page does not jump when data lands. One spinner in the region that is loading, never a
full-page spinner over content that is already on screen.

```html
<ul class="list" aria-busy="true">
  <li class="row skeleton" style="height:44px"></li>
  <li class="row skeleton" style="height:44px"></li>
</ul>
```

**Failed.** A failed load must never look like an empty list. It says what failed, it keeps
the retry next to the message, and it is not styled as an empty state.

```html
<div class="failed" role="alert">
  <p>تعذّر تحميل القائمة. لم يُفقد شيء — أعد المحاولة.</p>
  <button class="btn sec">إعادة المحاولة</button>
</div>
```

**Zero.** A zero in a list is a number, printed as `٠` at 18px or more, with its unit if it has
one. It is never a dot, never a blank cell, never a dash. A dash means "not applicable"; a
blank means "we did not measure"; `٠` means the answer is zero — and those are three different
facts that a list must not confuse.

```html
<td class="num">٠</td>          <!-- the answer is zero -->
<td class="num">—</td>          <!-- does not apply -->
<td class="num" aria-label="لم يُقس"> </td>  <!-- not measured, and said so -->
```

The check fails a list that renders a blank cell in a numeric column with no marker, and it
fails Arabic prose under 16px in any of these four states — the state a person sees when
something is wrong is not the place to save three pixels.

## Numbers and money

- One formatter per product, imported by every screen and by the API responses a screen
  prints. Two formatters is two answers to the same question.
- Money: `٣٬١٤٠ ج.م و٥٠ قرش`; grouping at four digits; zero minor units never printed;
  currency always present.
- A percentage: `٢٫٧٥٪`, Arabic percent sign attached.
- Dates: `١٨ ديسمبر ٢٠٢٦، ٧:٣٠ م`.
- A figure at 18px minimum, 20 in dense rows. This is the numeral floor, and it exists so a
  `٥` and a `٠` are never a guess.
