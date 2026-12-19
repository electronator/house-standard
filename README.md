# Arabic RTL house standard

One written standard for every interface we build, web or app, and one check that fails a
screen which leaves it. It exists because the level kept resetting: the standard lived in
conversation, died with it, and each new task started from whatever the next person thought
was good. This file is the level.

- `tokens/tokens.json` — every value, machine-readable. **Nothing above this file may
  hard-code a colour, a size, a space, a radius or a shadow.**
- `tokens/tokens.css` — the same values as CSS custom properties, generated from the JSON.
- `standard/foundations.md` — colour, type, spacing, shape, elevation, layout, icons.
- `standard/components.md` — button, card, field, table, navigation, badge, and the empty,
  error and loading states.
- `standard/arabic.md` — the Arabic rules, each with the defect it already cost us.
- `checks/check.mjs` — the enforcement. It does not judge beauty; it makes it impossible to
  silently ship a Latin digit in an Arabic sentence, money with no currency, a size off the
  scale, a space off the scale, a colour outside the palette, a colour, a size or a space
  written in a `style` attribute, a horizontal overflow at 390, a printed zero-piastre,
  Arabic prose under 16px, or a navigation that is a row rather than a sidebar.

## Where the values come from

Not from taste in the abstract. Three products the owner has actually seen:

1. **design-system** (`tokens/tokens.css`) — the dark ladder, accent and status colours,
   glass rules, type scale, spacing and radius that the ride, market, clinic, restaurant and
   seam screens were built on.
2. **Publisher panel (rewayat)** — the light palette and the maroon accent: `--ink #1e293b`,
   `--canvas #f4f6fa`, `--accent #7b2448`.
3. **nashr panel** — its measured light and dark values: `--pri #0b6bcb`, `--bg #f5f6f8`,
   `--card #fff`, `--bd #dde1e6`; dark `#12161b / #1b2128 / #2d353f`.

Where the three disagreed, the standard picks one value and says why in the file.

## Use it

```bash
node checks/check.mjs --file path/to/page.html
node checks/check.mjs --url https://example.com/admin --cookie 'session=…' --width 1440
node checks/check.mjs --selftest
```

Exit codes: `0` clean, `1` findings, `3` not measured (the page did not render — a 500, a
redirect to sign-in, or a Django error page served with HTTP 200). A page that did not render
is never reported as a page with no findings.

Node needs `puppeteer-core` on `NODE_PATH` and Chrome at `/usr/bin/google-chrome` (override
with `CHROME`).

## The rule

A screen is done when it passes the check **and** has been looked at, at 1440, 768 and 390,
by a person who read the render rather than the code. The check catches what is measurable;
it cannot catch a page that is compliant and still reads as a developer's placeholder.

Two products proved it on the same day. A Quran reader built, installed, launched and listed its surahs with
correct verse counts while its own name was clipped to «المصح» in the header. A legal-documents app opened on an
onboarding page whose English sentence ended in «.minutes». Both builds were green, both apps ran, both screens were
wrong. Neither defect was reachable from the source or from a passing test - only from a frame, taken at a real
width, and read.

## Two gates, not one

There are two rule sets in this repository's orbit and they answer different questions. A
number from one of them is not a number from the other, and a report that does not say which
gate it came from is not a measurement.

**`checks/check.mjs` — the gate.** Eleven rules: digit set, currency, type scale, space scale,
palette, inline style, overflow at 390, zero piastres, Arabic floor, horizontal navigation,
header rows. This is what a product passes to be called migrated. `--selftest` proves the rules
fire on a deliberately wrong page.

**`checks/selfcheck.mjs` — the self-test rules.** Touch targets, money form, the middle dot,
the text floor, and whether the font stack actually loaded. These are the rules this standard
was built with, and a product that passes the gate can still fail every one of them: nashr read
0 on the gate at 390 and 768 and 1440 while 53 of these were live on the same screens.

Neither set is a superset. The touch-target rule does not live in `check.mjs` because it needs
a hit-area judgement the gate cannot make for a page in general: a 20px checkbox inside a 44px
label is a 44px target, and a 20px checkbox with nothing around it is a 20px target. The rule
resolves the label before it judges, and `checks/fixtures/touch-label.html` (passes) and
`checks/fixtures/touch-bare.html` (fails, `20x20 < 44x44`) keep it honest in both directions.

How to report a number, therefore:

> **gate:** 0 findings at 390, 768 and 1440 across fifteen screens (45 measurements)
> **self-test:** 0 at 390 after the label fix

Not "the screens are clean". The second sentence is the one that gets believed, and the first
is the one that was true.

## Evidence: how a frame is taken

A frame is evidence only if it was taken the way the screen is actually seen. Three rules, each
of them paid for:

**Never `fullPage`.** Chrome widens the viewport to capture the whole document, and a
`position: fixed` element is painted where it was at capture time, not where it sits in the
page. The picture then shows a bar or a floating button lying across a card, and a reader
concludes the content is covered when it is not. Measured twice in one day on two products: a
panel's 390 overview, where the page was correct and the capture was not; and a shop screen,
where a floating button appeared over a card while the measurement said the bar was fixed at
731–800, the page carried 92px of bottom padding, and the last card ended at 692. If a
`fullPage` capture is unavoidable for some other purpose, every fixed element in it is out of
judgement - the frame cannot testify about them.

**Wait for the thing the frame claims to show, not for `load`.** `load` fires when the
document and its assets are done; it says nothing about whether the data arrived, the list
rendered or the dialog opened. A capture taken on `load` is a picture of a screen mid-thought,
and the finding it produces will be about the harness. Wait on the selector whose presence
makes the claim true.

**Name the width.** A frame is evidence at the width it was taken and at no other. A capture at
1440 says nothing about 390, and a capture at a viewport that was widened to fit the document
says nothing about either.

## The header: one title, one line, at the start

A real screen, at a real width, in an RTL app: «المصحف» was drawn at the far left of the bar in a column too
narrow for it, broke after «المصح», dropped the «ف» to a second line, and the bar's own height cut that line off.
Beside it six actions - «الصلاة», «الأذكار», «تلقائي», play, search, info - were all fully drawn, running from the
right edge leftwards. The app built, installed, launched, and listed its surahs with correct verse counts while its
own name was illegible. Nothing in the build or the tests could see it; the frame could.

The rule, measured at **320 and 390**: the header carries the screen's name, and

- the title is **one line** - its text boxes are counted, not its element height, because a padded title is 53px
  tall on one line and measuring the box calls every padded title wrapped;
- the title is **at the start** - at most one control (the menu) may stand between the start edge and the title,
  and it may not be clipped by its box or by the bar;
- **if the actions do not fit, the actions go into a menu.** At 390 with a 22sp title there is room for about four
  48dp actions; at 320 for about two. The answer is fewer visible actions or an overflow menu, never a smaller
  title and never a wrapped one.

Four findings carry it: `header-title-wrap`, `header-title-start`, `header-title-clip`, `header-overflow` (the
actions pushing the title out of the bar) and `header-clip` (the bar cutting its own content). Fixtures:
`checks/fixtures/header-bad.html` fails on two of them, `header-ok.html` passes.

## A sweep says what it did not cover

A number without its coverage is a claim, not a measurement. "Zero header findings" means nothing until it says
across what: which pages, which widths, and - the half that gets left out - which products could not be rendered at
all. The sweep that produced the header rule read:

> measured: 10 states in till-live, 2 screens in design-system, nav.html, the nashr panel at 320 and 390 - 0 header
> findings. not measured: every Android app (no source tree, no emulator), and the repositories in the workspace
> that are bare `.git` with no working tree.

The second sentence is worth more than the first. It tells the next person where to look, it stops the report from
implying a coverage it never had, and it is the only way a later finding on an unmeasured product reads as new work
instead of a missed one.

## English inside a right-to-left container: the full stop goes to the wrong end

A real onboarding screen, 390dp, in a debug build of a legal-documents app whose direction is right:

> A library of ready contracts, pleadings and
> templates. Edit them, add your details and print in
> **.minutes**

The string is "…and print in minutes." The bidi algorithm resolves a trailing neutral character to the
**paragraph's** direction, not the sentence's, so inside an RTL container the closing full stop is placed at the
visual start of the last line. It is not a defect in that string: it is how the app lays out LTR text in an RTL
layout, and it reaches every English sentence that ends in punctuation.

Measured case by case at 390 (`checks/fixtures/bidi-punctuation-bad.html`):

| the sentence ends with | drawn at the start of the last line? |
|---|---|
| a full stop | **yes** - `.minutes` |
| a question mark | **yes** - `?file` |
| a colon | **yes** - `:following` |
| a colon mid-sentence | no - it stays between the two words |
| no punctuation | no |
| a digit then a full stop (`The total is 19.`) | no - the stop stays with the number |

So the punctuation that flips is the one at the **end of the run**, and a mid-sentence colon is not the same case.
A rule that fired on every colon would be wrong three times out of six.

**The fix, by case.**

1. *One English sentence inside an Arabic screen.* Put the direction on the element that holds the sentence:
   `dir="ltr"` (web) or `android:textDirection="ltr"` / `LayoutDirection.Ltr` on that `TextView` (Android). The
   paragraph direction becomes LTR and the full stop sits where the sentence ends. If the text's language is not
   known at build time, `dir="auto"` / `TEXT_DIRECTION_FIRST_STRONG` is the same fix chosen by the content.
2. *An English paragraph that wraps.* The direction has to be on the **block that wraps**, not on an inline span.
   An inline span leaves the paragraph direction RTL, so every line is laid out by the paragraph and the last
   line's punctuation still flips - the period then looks like a different bug because it has moved to a different
   line.

Where you cannot set a direction at all (a string from an API rendered into an existing node), isolate it:
`\u2066` (LRI) before and `\u2069` (PDI) after, or `unicode-bidi: isolate` on the span.

The check (`bidi-punctuation`) walks the characters of each mostly-Latin element whose computed direction is
`rtl`, groups them into rendered lines, and reads the first character of the last line. Fixtures:
`bidi-punctuation-bad.html` fails on three of its six paragraphs, `bidi-punctuation-ok.html` passes.

## Auditing a build: the artifact comes first

An audit of a build whose source nobody can find cannot be checked, reproduced or fixed. So the first lines of any
report on a shipped artifact are its identity, not its findings:

| | |
|---|---|
| file | `Nashr_Reader_v1.2-e5f45163.apk` |
| sha256 | `6b0cc3dd73de7cf909a965869d992ed7c98c06db2330e4b77bdbca0ca9283b12` |
| package | `com.nashr.reader` (resources say `com.nashr.reader.sample`) |
| builder | Android Gradle Plugin 8.7.3 |
| content pack | `assets/nashr/config.json` - `app_uid: demo-app`, `issued_at: 2026-12-07` |
| where it came from | attached by the coordinator, 08:27:58 |
| what it does not establish | any repository. No source tree for this build was in hand. |

Two lines of that table settled, in fifteen minutes, a question that had cost an hour: the APK in hand and the
screen in the frames were the same build, and the tree the team was reading was an older UI. Without them the
argument would have been about whose memory of the file was right.

The same rule applies to a web build: the deployed commit sha, the URL, and the time of capture. A frame with no
artifact behind it is an anecdote.
