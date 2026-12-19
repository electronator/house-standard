# Arabic

Rules that already cost us defects. Each one is written with the defect it came from, because
a rule without its reason gets dropped by the next person.

## Digits

- **Arabic-Indic `٠١٢٣٤٥٦٧٨٩`** for every quantity, money figure, count, percentage and date.
- **Latin digits for identifiers**: package names, ids, URLs, codes, phone numbers, and inside
  input fields where a Latin keyboard is expected.
- A string that carries an Arabic letter **and** a Latin digit is a defect unless the digit is
  part of an identifier.
  *From:* a dashboard whose only large numbers were `3`, `5` and `0` in a page that was
  otherwise entirely Arabic.

## Money

- Shape: `٣٬١٤٠ ج.م و٥٠ قرش`.
- Grouping mandatory at four digits, separator `٬` (U+066C).
- Zero minor units never printed: `٣٠ ج.م`, never `٣٠ ج.م و٠٠ قرش`.
- A money figure always shows its currency. A bare number is not money.
- **One formatter**, shared. *From:* a receipt frame that still printed `٧٢ و٥٠` — neither a
  decimal nor a currency — months after the shared formatter existed, because it was one frame
  nobody re-read.

## Percent

- `٢٫٧٥٪`, decimal separator `٫` (U+066B), Arabic percent sign `٪` attached to the number.
- A bare decimal without `٪` at the end is a defect.

## The zero

- `٠` is a dot; `٥` is a closed ring. In Cairo at 18px and above they are unmistakable.
- Below 18px a `٠` beside a `٥` is a misread waiting to happen — which is why the numeral
  floor is 18px and not 12px.
- A zero is never used as a placeholder for "no data". Six large zeros on a dashboard are six
  things the reader learns to ignore.

## Punctuation

- Use `،` `؛` `؟` `٪`. Never the Latin `,` `;` `?` `%` inside an Arabic sentence.
- A neutral character between Arabic and a number is a bidi hazard: a pipe `|` or a hyphen
  between an Arabic label and a figure reverses the run on the page. Use the Arabic comma, or
  put the figure in its own element.
  *From:* a notification summary that read as scrambled fragments because it was one string
  joined with `|` and a Latin word.

## Direction

- Logical properties only: `inset-inline-start/end`, `margin-inline`, `padding-inline`,
  `border-inline-*`. A physical `left` in a shared component is a defect that shows up in the
  other direction, and someone will ask for English.
- Active and edge markers go on the **inline-start** edge, so they follow the text and not the
  screen.
- Numbers, code and identifiers are isolated (`unicode-bidi: isolate`) so they cannot reorder
  the sentence around them.
- **A mark that does not mean direction is drawn with physical borders**, not logical ones. A
  tick built from `border-inline-start` + `border-bottom` and rotated is a tick in English and a
  right-pointing chevron in Arabic, because the logical edge flips underneath it. If the mark
  genuinely means direction — back, next, an arrow — it must mirror; if it means "done" or
  "included", it must not.
  *From:* the sign-in door, where the same three proof lines carried a check in English and a
  chevron pointing right in Arabic — in a language whose forward is left. The check reported
  zero findings; it was found by looking at the two frames side by side.

## Type

- Family starts with a face that exists on Android: `system-ui`, `Noto Sans Arabic`. `Segoe UI`
  and `Tahoma` are not on the device the user holds.
  *From:* a font stack measured on the build machine and broken on the phone.
- Arabic prose floor **16px**, preferred **18px** for anything read as a paragraph. Dots and
  diacritics close up below that.
- Body leading 1.75. Tracking 0 — letter-spacing breaks the joins.
- No punctuation inside a Kufi headline: the face's own marks are the punctuation.

## Layout

- **390px floor.** Designed at 390 first. A horizontal scrollbar at 390 is a defect.
- Touch 44×44.
- A root `font-size` below 16 rescales every rem on the page; it is a defect, not a shortcut.
  *From:* `html{font-size:15px}` copied into a market and three pharmacy stylesheets — the rule
  that gets copied is the rule that gets checked.

## Words

- The screen talks to its user, not to its reviewer. «PBKDF2-HMAC-SHA256» and
  «Etc/UTC» and «HTTP 200» are not interface copy.
- An error names what failed and what to do. The technical cause goes to the log.
- A permission note is not a paragraph. If a screen needs three sentences to explain a
  checkbox, the checkbox is the wrong control.

## Language

- A product whose content has a language opens in that language, not in the device's. The
  content's language is the product's language; the phone's locale is a setting the reader may
  have chosen for an unrelated reason.
- `system` and the other language are explicit choices in settings, and the chosen language wins
  over the device on every screen, including the ones the platform draws for you.
- A screen that follows the device while the content is in one language ships a half-translated
  interface to everyone whose phone is not in that language, and the reader cannot tell whether
  the product is unfinished or translated.
- *From:* the Ebook Publisher reader defaulted to the device locale. Its resources were complete
  in both languages — 114 keys on each side, none missing, no English literal in a layout — and it
  still showed an English interface over Arabic content on an English phone. The missing
  translation was never the defect; the default was. A captured frame suggested missing strings,
  and the APK's own resource table showed the frame was the phone's locale. Measure the build, not
  the picture.
