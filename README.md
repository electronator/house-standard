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
