#!/usr/bin/env node
/* House standard check — Arabic RTL interfaces.
 *
 * It does not judge beauty. It makes it impossible to silently ship something that
 * leaves the standard: a Latin digit inside an Arabic sentence, money without a
 * currency, a size off the scale, a space off the scale, a colour that is not in the
 * palette, a horizontal overflow at 390, a printed zero-piastre, Arabic prose under
 * the 16px floor.
 *
 *   node checks/check.mjs --file page.html [--width 390] [--json]
 *   node checks/check.mjs --url https://… [--cookie 'a=b'] [--width 1440]
 *   node checks/check.mjs --selftest          prove it fails on a wrong screen
 *   node checks/check.mjs --emit-css          print tokens.css from tokens.json
 *
 * Exit: 0 clean, 1 findings, 3 not measured (the page did not render).
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const require = createRequire(process.env.NODE_PATH ? process.env.NODE_PATH + "/" : import.meta.url);
const puppeteer = require("puppeteer-core");
const HERE = dirname(fileURLToPath(import.meta.url));
const TOKENS = JSON.parse(readFileSync(resolve(HERE, "../tokens/tokens.json"), "utf8"));

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf("--" + n); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : true); };
const has = (n) => args.includes("--" + n);

if (has("emit-css")) { console.log(readFileSync(resolve(HERE, "../tokens/tokens.css"), "utf8")); process.exit(0); }

/* ---------- the allowed sets, derived from tokens.json ---------- */
const TYPE_PX = new Set(Object.values(TOKENS.type.scale_px).map(Number));
const SPACE_PX = new Set(TOKENS.space.scale_px.map(Number));
const RADIUS_PX = new Set(Object.values(TOKENS.radius).map(Number));
const PALETTE = new Set();
function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16)).join(",");
}
function addColour(v) {
  if (typeof v !== "string") return;
  if (v.startsWith("#")) PALETTE.add(hexToRgb(v));
  const m = v.match(/rgba?\(([^)]+)\)/);
  if (m) PALETTE.add(m[1].split(",").map((x) => x.trim()).slice(0, 3).join(","));
}
for (const group of ["dark", "light"]) for (const v of Object.values(TOKENS.colour[group])) addColour(v);
for (const fam of Object.values(TOKENS.colour.accent_families)) { if (typeof fam === "object") for (const v of Object.values(fam)) addColour(v); }
for (const fam of Object.values(TOKENS.colour.status)) for (const v of Object.values(fam)) addColour(v);
for (const v of Object.values(TOKENS.colour.glass)) if (typeof v === "string") addColour(v);
PALETTE.add("255,255,255"); PALETTE.add("0,0,0"); PALETTE.add("transparent");
const ARABIC_FLOOR = Number(Object.keys(TOKENS.type.scale_px).find((k) => TOKENS.type.scale_notes[k].includes("Arabic prose floor")) || 16);
const NUMERAL_FLOOR = 18;

/* ---------- the measurement, run in the page ---------- */
function measure(cfg) {
  const ARABIC = /[\u0600-\u06FF]/;
  const LATIN_DIGIT = /[0-9]/;
  const ARABIC_DIGIT = /[\u0660-\u0669]/;
  const IDENT = "code,pre,kbd,samp,input,textarea,select,[data-ident],.ident,.mono,.ltr,script,style";
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false;
    return true;
  };
  const path = (el) => {
    const bits = [];
    while (el && el.nodeType === 1 && bits.length < 4) {
      let s = el.tagName.toLowerCase();
      if (el.id) { bits.unshift(s + "#" + el.id); break; }
      if (el.className && typeof el.className === "string") s += "." + el.className.trim().split(/\s+/).slice(0, 2).join(".");
      bits.unshift(s);
      el = el.parentElement;
    }
    return bits.join(" > ");
  };
  const px = (v) => Math.round(parseFloat(v) * 100) / 100;
  const rgbOf = (v) => { const m = String(v).match(/rgba?\(([^)]+)\)/); return m ? m[1].split(",").map((x) => Math.round(parseFloat(x))).slice(0, 3).join(",") : null; };
  const TYPE = new Set(cfg.typePx);
  const SPACE = new Set(cfg.spacePx);
  const PAL = new Set(cfg.palette);
  const findings = [];
  const add = (rule, el, detail, value) => findings.push({ rule, where: path(el), detail, value });

  const all = [...document.querySelectorAll("body *")].filter(visible);
  for (const el of all) {
    const s = getComputedStyle(el);
    const text = (el.textContent || "").trim();
    const leaf = !el.children.length && text.length > 0;
    const isIdent = !!el.closest(IDENT);
    const size = px(s.fontSize);

    if (leaf && !isIdent) {
      // 1. digit set: an Arabic sentence carrying Latin digits
      if (ARABIC.test(text) && LATIN_DIGIT.test(text)) add("digit-set", el, "Arabic text with Latin digits", text.slice(0, 60));
      // 2. Arabic prose under the floor
      if (ARABIC.test(text) && size < cfg.arabicFloor && text.length > 3) add("arabic-floor", el, `Arabic text at ${size}px, floor is ${cfg.arabicFloor}px`, text.slice(0, 60));
      // 3. zero piastres printed
      if (/و٠٠\s*(قرش|هللة|سنت)|و00\s*(قرش|هللة|سنت)|٫٠٠\b|٫٠٠٠\b/.test(text)) add("zero-piastre", el, "zero minor units are never printed", text.slice(0, 60));
      // 4. a bare figure below the numeral floor
      if (ARABIC_DIGIT.test(text) && size < cfg.numeralFloor && text.replace(/[^\u0660-\u0669]/g, "").length >= 1 && /^[\s\u0660-\u0669٬٫٪]+$/.test(text)) add("numeral-floor", el, `a figure at ${size}px, floor is ${cfg.numeralFloor}px`, text.slice(0, 40));
    }
    // 5. money without a currency
    if (el.matches("[data-money],.money,[data-amount]")) {
      const t = (el.textContent || "").trim();
      if (!/ج\.م|جنيه|ريال|د\.ك|دولار|٪|%/.test(t)) add("currency", el, "a money figure with no currency", t.slice(0, 40));
    }
    // 6. type off the scale
    if (leaf && !TYPE.has(Math.round(size)) && size > 0) add("type-scale", el, `font-size ${size}px is not on the scale`, text.slice(0, 40));
    // 7. space off the scale
    for (const prop of ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "marginTop", "marginRight", "marginBottom", "marginLeft", "gap"]) {
      const v = px(s[prop] || 0);
      if (v > 0 && !SPACE.has(Math.round(v))) { add("space-scale", el, `${prop} ${v}px is not on the scale`, ""); break; }
    }
    // 8. a value written in a style attribute: it lives in a class, or it lives in 85 places
    const st = el.getAttribute("style") || "";
    if (st) {
      const props = st.split(";").map((x) => x.split(":")[0].trim().toLowerCase()).filter(Boolean);
      const bad = props.filter((p) => /^(color|background|background-color|font-size|margin|margin-(top|right|bottom|left|inline|inline-start|inline-end|block|block-start|block-end)|padding|padding-(top|right|bottom|left|inline|inline-start|inline-end|block|block-start|block-end)|gap|row-gap|column-gap)$/.test(p));
      if (bad.length) add("inline-style", el, `style attribute carries ${bad.join(", ")}`, "");
    }
    // 9. colour off the palette
    for (const prop of ["color", "backgroundColor"]) {
      const v = s[prop];
      const key = rgbOf(v);
      if (key && !PAL.has(key) && !(prop === "backgroundColor" && key === "0,0,0")) { add("palette", el, `${prop} rgb(${key}) is not in the palette`, ""); break; }
    }
  }
  // 9. the primary navigation is a sidebar, never a row across the top
  for (const nav of [...document.querySelectorAll('nav,[role="navigation"],.nav,.tabs,.topnav,.navbar')].filter(visible)) {
    const r = nav.getBoundingClientRect();
    const items = nav.querySelectorAll('a,button').length;
    if (items >= 3 && r.width > r.height * 3) add("nav-horizontal", nav, `navigation is a row, not a sidebar (${Math.round(r.width)}x${Math.round(r.height)}, ${items} items)`, "");
    else if (nav.closest("header")) add("nav-horizontal", nav, "navigation sits inside the top bar; the bar holds the name, the account and search only", "");
  }
  // 10. the top bar is one row. A bar that wraps is a bar nobody designed for its width:
  // the height tells you, because the tallest child cannot be taller than one row.
  for (const h of [...document.querySelectorAll('header,[role="banner"]')].filter(visible)) {
    const kids = [...h.children].filter(visible);
    if (!kids.length) continue;
    const cs = getComputedStyle(h);
    const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const inner = h.getBoundingClientRect().height - pad;
    const tallest = Math.max(...kids.map((k) => k.getBoundingClientRect().height));
    if (tallest > 0 && inner > tallest * 1.5 + 8) add("header-rows", h, `the bar is ${Math.round(inner)}px tall around a ${Math.round(tallest)}px tallest child, so it wrapped`, "");
  }
  // 14. English inside a right-to-left container keeps its sentence-ending punctuation at the end.
  // The bidi algorithm resolves a trailing neutral to the PARAGRAPH's direction, not the sentence's, so in an RTL
  // container "…and print in minutes." is drawn as ".minutes" - the full stop lands at the visual start of the last
  // line. It is not a bug in one string: it is how the app wraps LTR text in an RTL layout, and it affects every
  // English sentence that ends in punctuation. The fix is a direction on the text, not a different string.
  {
    const punct = /^[.?!:,;)]/;
    const lineOf = (el) => {
      const r = document.createRange(), chars = [];
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        for (let i = 0; i < n.data.length; i++) {
          r.setStart(n, i); r.setEnd(n, i + 1);
          const rect = r.getClientRects()[0];
          if (rect) chars.push({ ch: n.data[i], top: Math.round(rect.top), left: rect.left });
        }
      }
      if (!chars.length) return null;
      const last = Math.max(...chars.map((c) => c.top));
      const line = chars.filter((c) => c.top === last).sort((a, b) => a.left - b.left);
      const first = line.find((c) => c.ch.trim());
      return first ? first.ch : null;
    };
    for (const el of all) {
      const txt = (el.textContent || "").trim();
      if (txt.length < 20) continue;
      if ([...el.children].some((c) => (c.textContent || "").trim().length > 0)) continue;
      const latin = (txt.match(/[A-Za-z]/g) || []).length;
      if (latin < txt.length * 0.5) continue;
      if (getComputedStyle(el).direction !== "rtl") continue;   // dir=ltr on the text is the fix
      const f = lineOf(el);
      if (f && punct.test(f)) add("bidi-punctuation", el, `the sentence's closing punctuation is drawn at the start of the last line ("${f}")`, txt.slice(0, 50));
    }
  }
  // 13. the header title is one line, and it is at the start.
  // A title that wraps is not a title: on a real screen «المصحف» broke after «المصح» and the «ف» fell to a second
  // line that the bar's own height cut off, while the six actions beside it were all fully drawn. The bar had room
  // for six actions and not for the name of the app. Both halves are measured here, at the narrowest widths a
  // product supports (320 and 390): the title's box must be at the inline-start edge, and its rendered text must
  // fit on one line without clipping.
  for (const h of [...document.querySelectorAll('header,[role="banner"],.appbar,.toolbar,.topbar')].filter(visible)) {
    const kids = [...h.children].filter(visible);
    if (!kids.length) continue;
    const cs = getComputedStyle(h);
    const startEdge = cs.direction === "rtl" ? h.getBoundingClientRect().right : h.getBoundingClientRect().left;
    // the title is the heading if the bar has one, otherwise the first child that is a short piece of text of its
    // own - not a wrapper around the navigation, whose text runs over four lines and would be called a wrapped title.
    const own = (k) => (k.textContent || "").trim();
    const isLeafish = (k) => ![...k.children].some((c) => own(c).length > 0);
    const title = h.querySelector("h1,h2,h3,h4,h5,h6") ||
      kids.find((k) => own(k).length > 0 && own(k).length <= 40 && isLeafish(k) && !k.matches("button,a,select,input"));
    if (!title) continue;
    const tr = title.getBoundingClientRect();
    const near = cs.direction === "rtl" ? Math.abs(startEdge - tr.right) : Math.abs(tr.left - startEdge);
    // One control may stand before the title: the menu button belongs at the start in every app that has one. What
    // must not happen is the title queueing behind a row of actions - in the Quran reader six of them sat between
    // the start edge and the name of the app, which is how a reader reaches the title last.
    const ctrls = kids.filter((k) => k.matches("button,a,select,input,[role=button]"));
    const before = ctrls.filter((k) => (k.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0).length;
    if (before > 1) add("header-title-start", title, `${before} controls stand between the start edge and the title`, (title.textContent || "").trim().slice(0, 40));
    else if (before === 0 && near > 16) add("header-title-start", title, `the title sits ${Math.round(near)}px from the start edge of the bar`, (title.textContent || "").trim().slice(0, 40));
    // lines are counted from the text's own boxes, not from the element's height: a title with 12px of padding is
    // 53px tall on one line, and measuring the box would call every padded title wrapped.
    const rg = document.createRange(); rg.selectNodeContents(title);
    const lineCount = rg.getClientRects().length;
    if (lineCount > 1) add("header-title-wrap", title, `the title is drawn on ${lineCount} lines`, (title.textContent || "").trim().slice(0, 40));
    if (title.scrollWidth > title.clientWidth + 1) add("header-title-clip", title, `the title needs ${title.scrollWidth}px in a ${title.clientWidth}px box`, (title.textContent || "").trim().slice(0, 40));
    // the bar cutting its own content is the other half of the same defect: the second line was drawn and then
    // hidden by the bar's height, so nothing looked wrong in the tree and the text was simply gone.
    if (h.scrollHeight > h.clientHeight + 1) add("header-clip", h, `the bar is ${h.clientHeight}px tall and its content is ${h.scrollHeight}px, so it clips`, "");
    // and the third shape of the same defect: the actions do not fit, so they push the title out of the bar.
    if (h.scrollWidth > h.clientWidth + 1) add("header-overflow", h, `the bar is ${h.clientWidth}px wide and its content is ${h.scrollWidth}px, so the actions pushed the title out`, "");
  }
  // 12. the screen says its own name.
  // A phone has no room for a title bar, so the name of the screen is the first thing that goes - and then the
  // drawer is closed, the document title is invisible, and every screen opens on content with no name. The check
  // compares what the page declares to be the current destination (aria-current="page") with a visible heading, so
  // a screen cannot carry two names, or none. A page that declares no current destination is not judged: it is not
  // a screen in a navigation, and that is the case for a fixture or a printed page.
  {
    const cur = [...document.querySelectorAll('[aria-current="page"]')].filter(visible)[0];
    if (cur) {
      const want = (cur.textContent || "").replace(/\s+/g, " ").trim();
      const heads = [...document.querySelectorAll('main h1,main h2,main h3,main h4,main h5,main h6,main [role="heading"],[role="main"] h1')].filter(visible);
      const first = heads[0];
      const got = first ? (first.textContent || "").replace(/\s+/g, " ").trim() : "";
      if (!first) add("screen-name", cur, `the screen declares itself "${want}" in the navigation and carries no visible heading`, want);
      else if (got !== want) add("screen-name", first, `the heading says "${got}" and the navigation calls the same screen "${want}"`, got);
    }
  }
  // 11. horizontal overflow at the narrow width.
  // scrollWidth alone misses a child that sticks out of a clipping ancestor, so the widest
  // in-flow elements are measured too. Fixed elements are excluded: a closed drawer parked
  // off-canvas is hidden on purpose and takes no space in the page.
  const de = document.documentElement;
  const wide = all.filter((e) => {
    if (getComputedStyle(e).position === "fixed") return false;
    return e.getBoundingClientRect().right > de.clientWidth + 1;
  });
  if (de.scrollWidth > de.clientWidth + 1 || wide.length) {
    const names = wide.slice(0, 3).map((e) => path(e));
    findings.push({ rule: "overflow-390", where: names.join(" | ") || "html", detail: `scrollWidth ${de.scrollWidth} vs clientWidth ${de.clientWidth}, ${wide.length} element(s) past the edge`, value: "" });
  }
  return { findings, width: de.clientWidth, height: de.clientHeight };
}

/* ---------- run ---------- */
async function run(target, width) {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--lang=ar-EG", "--force-color-profile=srgb"], headless: true,
  });
  const page = await browser.newPage();
  await page.setViewport({ width, height: width <= 430 ? 844 : 900, deviceScaleFactor: 1, isMobile: width <= 430 });
  if (target.cookie) await page.setCookie(...target.cookie.split(";").map((c) => { const [name, ...v] = c.trim().split("="); return { name, value: v.join("="), domain: new URL(target.url).hostname }; }));
  let response = null;
  try { response = await page.goto(target.url, { waitUntil: "load", timeout: 30000 }); }
  catch (e) { await browser.close(); return { status: "not-measured", reason: `the page did not open: ${e.message}` }; }
  await new Promise((r) => setTimeout(r, 700));
  const body = await page.evaluate(() => document.documentElement.outerHTML.slice(0, 20000));
  const ERROR_SIGNS = ["Traceback (most recent call last)", "TemplateSyntaxError", "InvalidTemplateLibrary", "TemplateDoesNotExist", "Invalid filter", "Technical 500"];
  const sign = ERROR_SIGNS.find((s) => body.includes(s));
  const code = response ? response.status() : 0;
  if (sign || code >= 400) { await browser.close(); return { status: "not-measured", reason: sign ? `HTTP ${code} with an error in the body: ${sign}` : `HTTP ${code}` }; }
  const cfg = {
    palette: [...PALETTE],
    typePx: [...TYPE_PX],
    spacePx: [...SPACE_PX],
    arabicFloor: ARABIC_FLOOR,
    numeralFloor: NUMERAL_FLOOR,
  };
  const result = await page.evaluate(measure, cfg);
  await browser.close();
  return { status: "measured", ...result };
}

if (has("selftest")) {
  const bad = resolve(HERE, "fixtures/bad.html"), good = resolve(HERE, "fixtures/good.html");
  const want = ["digit-set", "currency", "type-scale", "space-scale", "palette", "inline-style", "overflow-390", "zero-piastre", "arabic-floor", "nav-horizontal", "header-rows"];
  const b = await run({ url: "file://" + bad }, 390);
  const g = await run({ url: "file://" + good }, 390);
  const got = new Set((b.findings || []).map((f) => f.rule));
  let ok = true;
  console.log("selftest");
  for (const rule of want) { const hit = got.has(rule); if (!hit) ok = false; console.log(`  ${hit ? "FAILS  " : "MISSES "} bad.html → ${rule}`); }
  const goodClean = g.status === "measured" && g.findings.length === 0;
  if (!goodClean) ok = false;
  console.log(`  ${goodClean ? "PASSES " : "DIRTY  "} good.html → ${g.findings ? g.findings.length : "?"} findings`);
  console.log(ok ? "selftest: OK — the check fails the wrong screen and passes the right one" : "selftest: BROKEN");
  process.exit(ok ? 0 : 1);
}

const file = flag("file"), url = flag("url"), width = Number(flag("width", 390));
if (!file && !url) { console.error("usage: check.mjs --file page.html | --url https://… | --selftest"); process.exit(2); }
const target = url ? { url, cookie: flag("cookie") } : { url: "file://" + resolve(file) };
const res = await run(target, width);
if (res.status === "not-measured") {
  console.log(`NOT MEASURED: ${target.url}\n  ${res.reason}\n  no findings are reported for a page that did not render`);
  process.exit(3);
}
const byRule = {};
for (const f of res.findings) (byRule[f.rule] ||= []).push(f);
if (has("json")) { console.log(JSON.stringify({ url: target.url, width: res.width, findings: res.findings, byRule }, null, 2)); }
else {
  for (const [rule, list] of Object.entries(byRule)) {
    console.log(`${rule} (${list.length})`);
    for (const f of list.slice(0, 6)) console.log(`  ${f.where}  ${f.detail}${f.value ? "  «" + f.value + "»" : ""}`);
    if (list.length > 6) console.log(`  … ${list.length - 6} more`);
  }
  console.log(res.findings.length ? `\nMEASURED at ${res.width}px: ${res.findings.length} findings` : `MEASURED at ${res.width}px: 0 findings`);
}
process.exit(res.findings.length ? 1 : 0);
