// Contrast check for unslop, measured instead of guessed.
//
//   node contrast.mjs '#a1a1a6' '#141415'          one pair
//   node contrast.mjs <url or file> [--dark|--light] [--width 1440] [--json]
//
// The page mode renders the screen with Playwright, walks every element that
// holds visible text, works out the background it really sits on (compositing
// translucent layers up the tree) and reports every pair under WCAG AA:
// 4.5:1 for body text, 3:1 for large text (24px, or 18.66px at 600 and up).
// Text over an image or gradient cannot be measured this way and is listed
// separately so someone looks at it.
//
// Sources: measuring contrast with a script instead of judging it comes from
// https://github.com/cskwork/superdesign-skill [superdesign]; the 4.5:1 and 3:1 thresholds are
// WCAG AA. Rendering the page, compositing translucent backgrounds up the
// tree and listing text over images as unmeasured are [added]. The code is
// new. See CREDITS.md.

import { createRequire } from "node:module";
import { existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const usage = "usage: node contrast.mjs <foreground> <background>\n       node contrast.mjs <url or local file> [--dark | --light] [--width 1440] [--height 900] [--json]";
const args = process.argv.slice(2);
const positionals = args.filter((a, i) => !a.startsWith("--") && !/^--(width|height)$/.test(args[i - 1] ?? ""));
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : fallback;
};

function parse(text) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim());
  if (m) {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  const r = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(text.trim());
  if (r) return [+r[1], +r[2], +r[3]];
  return null;
}
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// ---------- pair mode ----------

if (positionals.length === 2 && parse(positionals[0]) && parse(positionals[1])) {
  const r = ratio(parse(positionals[0]), parse(positionals[1]));
  const mark = (ok) => (ok ? "pass" : "FAIL");
  console.log(`${r.toFixed(2)}:1  body AA ${mark(r >= 4.5)}  large AA ${mark(r >= 3)}  body AAA ${mark(r >= 7)}`);
  process.exit(r >= 4.5 ? 0 : 2);
}

// ---------- page mode ----------

const [url] = positionals;
if (!url || positionals.length !== 1) {
  console.error(usage);
  process.exit(1);
}
const onDisk = statSync(url, { throwIfNoEntry: false })?.isFile();
if (!onDisk && !/^[a-z][a-z\d+.-]*:/i.test(url)) {
  console.error(`"${url}" is not a file on disk, a URL, or a pair of colors like '#a1a1a6' '#141415'`);
  process.exit(1);
}
const target = onDisk ? pathToFileURL(resolve(url)).href : url;
const scheme = args.includes("--dark") ? "dark" : args.includes("--light") ? "light" : "no-preference";

async function browserKit() {
  for (const name of ["playwright", "playwright-core", "@playwright/test"]) {
    try {
      return await import(name);
    } catch {}
    try {
      return createRequire(join(process.cwd(), "package.json"))(name);
    } catch {}
  }
  console.error("Playwright is not installed. In your project, run `npm install -D playwright` followed by `npx playwright install chromium`.");
  process.exit(1);
}

const chrome = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((path) => path && existsSync(path));
const { chromium } = await browserKit();
const browser = await chromium.launch(chrome ? { executablePath: chrome } : {});
let result;
try {
  const page = await browser.newPage({ viewport: { width: option("width", 1440), height: option("height", 900) }, colorScheme: scheme, reducedMotion: "reduce" });
  await page.goto(target, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  result = await page.evaluate(() => {
    const rgba = (text) => {
      const m = /rgba?\(([^)]+)\)/.exec(text);
      if (!m) return null;
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    };
    const over = (top, bottom) => ({
      r: top.r * top.a + bottom.r * (1 - top.a),
      g: top.g * top.a + bottom.g * (1 - top.a),
      b: top.b * top.a + bottom.b * (1 - top.a),
      a: 1,
    });
    const background = (el) => {
      const layers = [];
      for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.backgroundImage && style.backgroundImage !== "none") return { image: true };
        const bg = rgba(style.backgroundColor);
        if (bg && bg.a > 0) {
          layers.push(bg);
          if (bg.a >= 1) break;
        }
      }
      let color = { r: 255, g: 255, b: 255, a: 1 };
      for (let i = layers.length - 1; i >= 0; i--) color = over(layers[i], color);
      return { color };
    };
    const label = (el) => {
      const id = el.id ? `#${el.id}` : "";
      const cls = typeof el.className === "string" && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 2).join(".")}` : "";
      return `${el.tagName.toLowerCase()}${id}${cls}`;
    };
    const seen = new Set();
    const fails = [];
    const unknown = [];
    let checked = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent.trim();
      const el = walker.currentNode.parentElement;
      if (!text || !el || seen.has(el)) continue;
      seen.add(el);
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      if (style.visibility === "hidden" || style.display === "none" || box.width === 0 || box.height === 0 || parseFloat(style.opacity) === 0) continue;
      if (el.closest("[aria-hidden='true'], script, style, noscript, svg")) continue;
      const fg = rgba(style.color);
      if (!fg) continue;
      const bg = background(el);
      const size = parseFloat(style.fontSize);
      const weight = parseInt(style.fontWeight, 10) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 600);
      const snippet = text.replace(/\s+/g, " ").slice(0, 48);
      checked++;
      if (bg.image) {
        unknown.push({ where: label(el), text: snippet, size });
        continue;
      }
      const ink = fg.a < 1 ? over(fg, bg.color) : fg;
      const lum = ({ r, g, b }) =>
        [r, g, b]
          .map((v) => {
            v /= 255;
            return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          })
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
      const [hi, lo] = [lum(ink), lum(bg.color)].sort((a, b) => b - a);
      const ratio = (hi + 0.05) / (lo + 0.05);
      const need = large ? 3 : 4.5;
      if (ratio < need) {
        const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
        fails.push({ where: label(el), text: snippet, ratio: +ratio.toFixed(2), need, size, weight, fg: hex(ink), bg: hex(bg.color) });
      }
    }
    fails.sort((a, b) => a.ratio - b.ratio);
    return { checked, fails, unknown };
  });
} finally {
  await browser.close();
}

if (args.includes("--json")) {
  console.log(JSON.stringify(result, null, 2));
} else {
  for (const f of result.fails) console.log(`FAIL ${f.ratio.toFixed(2)}:1 (needs ${f.need})  ${f.fg} on ${f.bg}  ${f.size}px/${f.weight}  ${f.where}  "${f.text}"`);
  if (result.unknown.length) {
    console.log(`\n${result.unknown.length} text elements sit on an image or gradient and need a look by eye, first few:`);
    for (const u of result.unknown.slice(0, 8)) console.log(`  ${u.where}  "${u.text}"`);
  }
  console.log(`\nunslop contrast: ${result.checked} text elements, ${result.fails.length} under AA, ${result.unknown.length} unmeasured`);
}
process.exit(result.fails.length ? 2 : 0);
