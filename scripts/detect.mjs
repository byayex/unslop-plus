// Static slop scan for unslop. No dependencies, no network, no model.
// It reads source files and reports the tells a grep can find, with file
// and line, so a run can be measured before and after instead of judged
// from memory. It is a floor, not the audit: layout, hierarchy, nested
// cards and the template look still need eyes on the rendered screen.
//
// Idea credit: the executable anti-slop gate in cskwork/superdesign-skill
// and the `impeccable detect` CLI in pbakaus/impeccable. The code is new.
//
// Every rule names where its sign comes from in `source`:
//   unslop       Damir Sokolovsky, https://heydamir.design/unslop (references/signs.md)
//   impeccable   https://github.com/pbakaus/impeccable
//   anthropic    https://github.com/anthropics/skills/tree/main/skills/frontend-design
//   samber       https://github.com/samber/cc-skills/tree/main/skills/frontend-design-deslop
//   superdesign  https://github.com/cskwork/superdesign-skill
//   design-slop  https://github.com/wpgaurav/design-slop
//   added        not in any source, added in this adaptation (CREDITS.md)
// The patterns and thresholds that turn a sign into a regex (which hues count
// as AI violet, how big a blur is a blob, and so on) are choices made for this
// script in every rule, whatever the sign's source.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const usage = `usage: node detect.mjs <file or folder>... [--json] [--min info|warn|error] [--only id,id] [--skip id,id] [--brand #hex,#hex]

Scans HTML, CSS and component files for slop signs and prints file:line findings.
  --json         machine readable output
  --min LEVEL    lowest severity to print and to fail on (default warn)
  --only / --skip  run or skip rules by id
  --brand        hex colors that are a real brand and must not be flagged as AI violet
Add the comment unslop-ok on a line to waive it there, ideally with a reason.
Exit codes: 0 clean, 2 findings at or above --min, 1 the scan itself failed.`;

const EXTENSIONS = new Set([".html", ".htm", ".css", ".scss", ".sass", ".less", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".vue", ".svelte", ".astro", ".mdx", ".twig", ".erb", ".hbs", ".liquid", ".php"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", ".nuxt", ".svelte-kit", ".output", "out", "coverage", "vendor", ".turbo", ".cache", "unslop-story"]);
const LEVELS = { info: 0, warn: 1, error: 2 };

// ---------- arguments ----------

const args = process.argv.slice(2);
const paths = [];
let json = false;
let min = "warn";
let only = null;
let skip = new Set();
let brand = [];
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  const value = () => {
    const v = args[++i];
    if (v === undefined) fail(`${arg} needs a value`);
    return v;
  };
  if (arg === "--json") json = true;
  else if (arg === "--min") min = value();
  else if (arg === "--only") only = new Set(value().split(","));
  else if (arg === "--skip") skip = new Set(value().split(","));
  else if (arg === "--brand") brand = value().split(",").map((c) => parseColor(c.trim())).filter(Boolean);
  else if (arg === "-h" || arg === "--help") {
    console.log(usage);
    process.exit(0);
  } else if (arg.startsWith("--")) fail(`unknown option ${arg}\n\n${usage}`);
  else paths.push(arg);
}
if (!paths.length) fail(usage);
if (!(min in LEVELS)) fail(`--min must be info, warn or error, got "${min}"`);

function fail(message) {
  console.error(message);
  process.exit(1);
}

// ---------- color helpers ----------

function parseColor(text) {
  let m = /^#([0-9a-f]{3,8})$/i.exec(text);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i.exec(text);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  m = /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i.exec(text);
  if (m) return hslToRgb(+m[1], +m[2] / 100, +m[3] / 100);
  return null;
}

function hslToRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255), a: 1 };
}

function toHsl({ r, g, b }) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

const COLOR_RE = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi;
const colorsIn = (text) => (text.match(COLOR_RE) || []).map(parseColor).filter(Boolean);
const isBrand = (c) => brand.some((b) => Math.abs(b.r - c.r) + Math.abs(b.g - c.g) + Math.abs(b.b - c.b) < 24);
// The violet to indigo band that default AI palettes live in.
const isAiViolet = (c) => {
  const { h, s, l } = toHsl(c);
  return h >= 245 && h <= 295 && s > 0.35 && l > 0.25 && l < 0.8 && !isBrand(c);
};
const isChromatic = (c) => {
  const { s, l } = toHsl(c);
  return s > 0.3 && l > 0.12 && l < 0.92;
};
const hueGap = (a, b) => {
  const d = Math.abs(toHsl(a).h - toHsl(b).h);
  return Math.min(d, 360 - d);
};

// Tailwind palette names mapped to a rough hue, enough to tell hue to hue gradients apart.
const TW_HUE = { red: 0, orange: 25, amber: 40, yellow: 50, lime: 80, green: 140, emerald: 155, teal: 175, cyan: 190, sky: 200, blue: 220, indigo: 240, violet: 260, purple: 275, fuchsia: 295, pink: 330, rose: 350 };
const TW_COLOR = Object.keys(TW_HUE).join("|");

// ---------- rules ----------
// Each rule gets one line (and the file) and returns a short detail string, or null.

const rules = [
  // Surfaces and color
  {
    id: "ai-violet",
    source: "unslop, superdesign",
    level: "warn",
    sign: "Violet or indigo from the default AI palette",
    fix: "One neutral ramp, accent from the product's world (or pass --brand if it really is the brand)",
    test(line) {
      if (new RegExp(`\\b(?:bg|text|from|via|to|border|ring|shadow|fill|stroke)-(?:violet|purple|indigo|fuchsia)-\\d{2,3}`).test(line)) return line.match(/(?:violet|purple|indigo|fuchsia)-\d{2,3}/)[0];
      const hit = colorsIn(line).find(isAiViolet);
      return hit ? `rgb(${hit.r}, ${hit.g}, ${hit.b})` : null;
    },
  },
  {
    id: "gradient-text",
    source: "unslop",
    level: "error",
    sign: "Gradient text",
    fix: "Solid primary text color",
    test: (line) => (/bg-clip-text|background-clip:\s*text|-webkit-background-clip:\s*text|-webkit-text-fill-color:\s*transparent/i.test(line) ? "clipped background on text" : null),
  },
  {
    id: "hue-gradient",
    source: "unslop",
    level: "warn",
    sign: "Gradient from one hue to another",
    fix: "One neutral surface; a gradient only as a small tone shift inside one neutral",
    test(line) {
      const tw = [...line.matchAll(new RegExp(`\\b(?:from|via|to)-(${TW_COLOR})-\\d{2,3}`, "g"))].map((m) => m[1]);
      if (new Set(tw).size >= 2) {
        const hues = tw.map((n) => TW_HUE[n]);
        const spread = Math.max(...hues) - Math.min(...hues);
        if (spread >= 30) return tw.join(" → ");
      }
      if (/(?:linear|radial|conic)-gradient\(/i.test(line)) {
        const colors = colorsIn(line).filter(isChromatic);
        for (let i = 0; i < colors.length; i++) for (let j = i + 1; j < colors.length; j++) if (hueGap(colors[i], colors[j]) >= 30) return "two hues in one gradient";
      }
      return null;
    },
  },
  {
    id: "colored-glow",
    source: "unslop",
    level: "error",
    sign: "Colored glow or colored shadow",
    fix: "Remove; depth from surface steps and hairlines, or a small neutral shadow on light themes",
    test(line) {
      if (new RegExp(`\\bshadow-(?:${TW_COLOR})-\\d{2,3}`).test(line)) return line.match(new RegExp(`shadow-(?:${TW_COLOR})-\\d{2,3}`))[0];
      const shadow = /(?:box-shadow|text-shadow|drop-shadow)\s*[:(]([^;}]*)/i.exec(line) || /\b(?:shadow|drop-shadow)-\[([^\]]*)\]/.exec(line);
      if (!shadow) return null;
      const body = shadow[1].replace(/_/g, " ");
      // An inset ring or a shadow with no blur is a border, not a glow.
      const glows = body.split(/,(?![^(]*\))/).some((part) => {
        if (/\binset\b/.test(part)) return false;
        const lengths = [...part.replace(COLOR_RE, "").matchAll(/-?[\d.]+(?:px|rem|em)?/g)].map((m) => parseFloat(m[0]));
        const blur = lengths[2] ?? 0;
        return blur > 1 && colorsIn(part).some(isChromatic);
      });
      if (glows) return "chromatic color in a shadow";
      return null;
    },
  },
  {
    id: "blur-blob",
    source: "unslop",
    level: "warn",
    sign: "Big blurred blob or color wash",
    fix: "Remove the blob; let one real visual carry the color",
    test: (line) => (/\bblur-(?:2xl|3xl)\b|filter:\s*blur\(\s*(?:[4-9]\d|\d{3,})px/i.test(line) ? "large blur" : null),
  },
  {
    id: "glass",
    source: "unslop",
    level: "info",
    sign: "Glass card: backdrop blur over a translucent white surface",
    fix: "Plain raised surface with a hairline",
    test: (line) => (/backdrop-blur|backdrop-filter:\s*blur/i.test(line) && /bg-white\/\d|rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0?\.\d/i.test(line) ? "backdrop blur + translucent white" : null),
  },
  {
    id: "neon-border",
    source: "unslop",
    level: "warn",
    sign: "Saturated colored border",
    fix: "Hairline: primary text color at 6 to 10% opacity",
    test(line) {
      const tw = new RegExp(`\\bborder-(?:${TW_COLOR})-(?:[3-6]00)\\b`).exec(line);
      if (tw && !/border-(?:red|green)-/.test(tw[0])) return tw[0];
      return null;
    },
  },

  // Type
  {
    id: "heavy-weight",
    source: "unslop",
    level: "warn",
    sign: "Heavy weight (700 to 900)",
    fix: "400 to 500, 600 at most for rare emphasis; hierarchy from size and color",
    test(line) {
      const m = /\bfont-(bold|extrabold|black)\b|font-weight:\s*(700|800|900|bold|bolder)\b/i.exec(line);
      return m ? m[0] : null;
    },
  },
  {
    id: "uppercase-tracked",
    source: "unslop",
    level: "warn",
    sign: "Uppercase label with wide tracking",
    fix: "Sentence case at normal tracking",
    test: (line) => (/\buppercase\b/.test(line) && /\btracking-(?:wide|wider|widest|\[0?\.\d+em\])/.test(line)) || (/text-transform:\s*uppercase/i.test(line) && /letter-spacing:\s*0?\.\d/i.test(line)) ? "uppercase + tracking" : null,
  },
  {
    id: "tight-small-text",
    source: "unslop",
    level: "warn",
    sign: "Negative letter spacing on small text",
    fix: "Zero or slightly positive tracking under 16px",
    test: (line) => (/\btracking-(?:tight|tighter)\b/.test(line) && /\btext-(?:xs|sm|base)\b/.test(line) ? "tracking-tight on small text" : null),
  },
  {
    id: "italic",
    source: "unslop, impeccable",
    level: "info",
    sign: "Italic for emphasis",
    fix: "Color or size instead; italic serif display headlines are their own template tell",
    test: (line) => (/(?:class(?:Name)?=["'`{][^"'`}]*\bitalic\b)|font-style:\s*italic/i.test(line) ? "italic" : null),
  },

  // Icons
  {
    id: "emoji",
    source: "unslop",
    level: "warn",
    sign: "Emoji used as icon or decoration",
    fix: "A line icon from one set, or nothing",
    test(line) {
      if (/^\s*(?:\/\/|\/\*|\*|<!--|#)/.test(line)) return null;
      const m = /[\u{1F300}-\u{1FAFF}\u{1F000}-\u{1F2FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2B50}\u{2B55}]/u.exec(line);
      return m ? m[0] : null;
    },
  },
  {
    id: "sparkle",
    source: "unslop",
    level: "error",
    sign: "Sparkle for anything AI",
    fix: "Remove, or a plain icon only where it explains something",
    test: (line) => (/✨|\bSparkles?\b(?=\s*(?:\/>|className|size|\)))/.test(line) ? "sparkle" : null),
  },

  // Spacing
  {
    id: "off-grid",
    source: "unslop",
    level: "warn",
    sign: "Spacing value off the 4px grid",
    fix: "A step on the 4px scale (2px only for nudges inside small controls)",
    test(line) {
      const tw = /\b-?(?:p[xytrbl]?|m[xytrbl]?|gap(?:-[xy])?|space-[xy]|top|left|right|bottom|inset(?:-[xy])?|[wh]|min-[wh]|max-[wh])-\[(\d+(?:\.\d+)?)px\]/g;
      for (const m of line.matchAll(tw)) {
        const n = parseFloat(m[1]);
        if (n > 2 && n % 4 !== 0) return m[0];
      }
      const css = /\b(?:padding|margin|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block)(?:-start|-end)?)?\s*:\s*([^;}"']+)/i.exec(line);
      if (css) {
        for (const v of css[1].matchAll(/(-?\d+(?:\.\d+)?)px/g)) {
          const n = Math.abs(parseFloat(v[1]));
          if (n > 2 && n % 4 !== 0) return `${css[0].trim()}`;
        }
      }
      return null;
    },
  },

  {
    id: "half-step",
    source: "added",
    level: "info",
    sign: "Tailwind half step (6, 10 or 14px)",
    fix: "Fine inside a small control; elsewhere move to the 4px scale",
    test(line) {
      const half = /\b(?:p[xytrbl]?|m[xytrbl]?|gap(?:-[xy])?|space-[xy])-(1\.5|2\.5|3\.5)\b/.exec(line);
      return half ? `${half[0]} (${parseFloat(half[1]) * 4}px)` : null;
    },
  },

  // Copy
  {
    id: "exclamation",
    source: "unslop",
    level: "warn",
    sign: "Exclamation mark in interface text",
    fix: "A plain statement",
    test(line) {
      if (/^\s*(?:\/\/|\/\*|\*|<!--|#)/.test(line) || /<!DOCTYPE/i.test(line)) return null;
      const m = /[\p{L}\p{N})\]]!{1,3}(?=[\s\p{Extended_Pictographic}\u{FE0F}]*(?:["'`<]|\{|$))/u.exec(line);
      // TypeScript non-null assertions, like project.demo! or user!.id
      if (m) {
        const token = line.slice(0, m.index + 1).split(/[\s"'`{(]/).pop();
        if (/^[\w$]+(?:\.[\w$]+)+$/.test(token)) return null;
      }
      return m && !/!=/.test(line.slice(m.index, m.index + 4)) ? m[0] : null;
    },
  },
  {
    id: "greeting",
    source: "unslop",
    level: "warn",
    sign: "Greeting headline",
    fix: "Name the context instead, like the page or the period",
    test: (line) => (/\b(?:Welcome back|Hey there|Hi there|Good (?:morning|afternoon|evening)),?\b|👋/i.test(line) ? "greeting" : null),
  },
  {
    id: "hype",
    source: "unslop; elevate, unleash, empower, leverage added",
    level: "warn",
    sign: "Hype word",
    fix: "Say what the thing actually does",
    test(line) {
      const m = /\b(?:supercharge[sd]?|seamless(?:ly)?|unlock(?:s|ing)? (?:the|your|new)|revolutioni[sz]e[sd]?|game[- ]chang(?:er|ing)|effortless(?:ly)?|next[- ]gen(?:eration)?|cutting[- ]edge|AI[- ]powered|10x (?:faster|better|more)|magical|elevate (?:your|the)|unleash|empower(?:s|ing)?|leverage the power)\b/i.exec(line);
      return m ? m[0] : null;
    },
  },
  {
    id: "placeholder-data",
    source: "unslop, superdesign",
    level: "warn",
    sign: "Fake looking data",
    fix: "Plausible numbers and names",
    test(line) {
      const m = /\$?123,456|\$?12,345\b|\[X\]|\bLorem ipsum\b|\bJohn Doe\b|\bJane Doe\b|\bAcme(?: Inc| Corp)?\b|\bXX%|\bTODO: copy\b/i.exec(line);
      return m ? m[0] : null;
    },
  },
  {
    id: "unverified-claim",
    source: "unslop",
    level: "info",
    sign: "Claim that cannot be checked",
    fix: "Ask whether it is real; make it quiet and specific, or remove it",
    test(line) {
      const m = /\b(?:Trusted|Loved|Used) by (?:over )?[\d,.]+[kKmM]?\+? |\b[\d,.]+[kKmM]?\+ (?:teams|users|companies|customers|developers)\b/.exec(line);
      return m ? m[0].trim() : null;
    },
  },
  {
    id: "badge",
    source: "unslop; HOT added",
    level: "info",
    sign: "PRO / New / Beta badge",
    fix: "Remove unless the product needs it, then quiet text",
    test(line) {
      const m = />\s*(PRO|NEW|BETA|HOT)\s*</.exec(line) || /["'`]\s*(?:New|Beta)\s*[✨🚀🔥]/u.exec(line);
      return m ? m[0].replace(/[<>]/g, "").trim() : null;
    },
  },
  {
    id: "em-dash",
    source: "superdesign",
    level: "info",
    sign: "Em dash in interface copy",
    fix: "A period, comma or colon; keep em dashes for long prose only",
    test: (line) => (/^\s*(?:\/\/|\/\*|\*|<!--|#)/.test(line) ? null : /\S\s?—\s?\S/.test(line) ? "—" : null),
  },
  {
    id: "arrow-link",
    source: "anthropic",
    level: "info",
    sign: "Arrow glyph on links and buttons",
    fix: "Let the label carry the action; an arrow only where direction means something",
    test: (line) => (/(?:\w\s*(?:→|->|&rarr;)\s*["'`<{]|>\s*(?:→|&rarr;)\s*<)/.test(line) ? "→" : null),
  },
  {
    id: "middot-meta",
    source: "anthropic",
    level: "info",
    sign: "Meta string glued with middle dots",
    fix: "Fewer facts, or separate them with layout instead of punctuation",
    test: (line) => ((line.match(/\s·\s/g) || []).length >= 2 ? "a · b · c" : null),
  },

  // Components
  {
    id: "side-tab",
    source: "impeccable, samber",
    level: "warn",
    sign: "Colored accent stripe down one side of a card",
    fix: "A status dot, a tint or nothing; the card edge stays a hairline",
    test(line) {
      if (/\bborder-[lrse]-(?:2|4|8|\[\d+px\])\b/.test(line) && new RegExp(`\\bborder-[lrse]?-?(?:${TW_COLOR}|primary|accent|brand)`).test(line)) return "border-l + color";
      if (/border-(?:left|right|inline-start|inline-end)\s*:\s*(?:[3-9]|\d{2})px\s+solid/i.test(line)) return "thick side border";
      return null;
    },
  },
  {
    id: "thick-border-rounded",
    source: "design-slop",
    level: "warn",
    sign: "Thick border on a rounded card",
    fix: "1px hairline, or a tint, or whitespace",
    test: (line) => (/\bborder-(?:2|4|8)\b/.test(line) && /\brounded-(?:lg|xl|2xl|3xl)\b/.test(line) ? "border-2+ with rounded" : null),
  },
  {
    id: "border-and-shadow",
    source: "samber, impeccable",
    level: "info",
    sign: "Hairline border and a soft drop shadow on the same element",
    fix: "Pick one: a hairline on dark themes, a small neutral shadow on light ones",
    test: (line) => (/\bborder\b(?!-)/.test(line) && /\bshadow-(?:md|lg|xl|2xl)\b/.test(line) ? "border + shadow" : null),
  },
  {
    id: "blob-radius",
    source: "samber, unslop",
    level: "info",
    sign: "Oversized radius on cards",
    fix: "Radius by size: controls 8 to 10, cards 12 to 16, panels 14 to 20",
    test: (line) => (/\brounded-(?:3xl|\[(?:2[4-9]|[3-9]\d)px\])\b/.test(line) ? "rounded-3xl" : null),
  },
  {
    id: "focus-removed",
    source: "added",
    level: "warn",
    sign: "Focus outline removed with nothing in its place",
    fix: "A visible focus-visible ring inside the palette (a tabindex=-1 skip-link target may waive it with unslop-ok)",
    test: (line) => (/\boutline-none\b|outline:\s*(?:none|0)\b/.test(line) && !/focus-visible|focus:ring|focus-visible:ring|:focus-visible/.test(line) ? "outline removed" : null),
  },

  // Motion
  {
    id: "looping-motion",
    source: "unslop, impeccable",
    level: "warn",
    sign: "Looping motion on something that is not live",
    fix: "Static; keep a pulse only on a real live status",
    test(line) {
      const m = /\banimate-(?:pulse|ping|bounce)\b|animation:[^;]*\binfinite\b/i.exec(line);
      return m ? m[0] : null;
    },
  },
  {
    id: "transition-all",
    source: "unslop",
    level: "warn",
    sign: "transition-all",
    fix: "Name the properties: color, background, border, opacity, transform",
    test: (line) => (/\btransition-all\b|transition:\s*all\b|transition-property:\s*all\b/i.test(line) ? "transition all" : null),
  },
  {
    id: "hover-scale",
    source: "unslop",
    level: "warn",
    sign: "Cards and buttons that grow or lift on hover",
    fix: "A color or surface step on hover, a tiny scale down on press",
    test(line) {
      const m = /\bhover:(?:scale-1(?:0[3-9]|[1-9]\d)|-translate-y-(?:[1-9]|\[\d+px\]))\b|group-hover:scale-1[1-9]\d/.exec(line);
      return m ? m[0] : null;
    },
  },
  {
    id: "bouncy-easing",
    source: "unslop, superdesign",
    level: "warn",
    sign: "Bouncy spring or overshooting easing",
    fix: `One ease-out curve, like cubic-bezier(0.22, 1, 0.36, 1)`,
    test(line) {
      for (const m of line.matchAll(/cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/g)) {
        if (+m[2] > 1 || +m[2] < 0 || +m[4] > 1 || +m[4] < 0) return m[0];
      }
      if (/\bbounce\s*:\s*0?\.[3-9]|type\s*:\s*["']spring["'][^}]*stiffness\s*:\s*[3-9]\d\d|ease-(?:bounce|elastic)|easeOutBack|easeOutElastic|back\.out/.test(line)) return "spring/bounce";
      return null;
    },
  },
  {
    id: "layout-animation",
    source: "unslop",
    level: "warn",
    sign: "Animating layout properties",
    fix: "Animate transform and opacity instead",
    test: (line) => (/transition(?:-property)?:\s*(?:[^;]*,\s*)?(?:width|height|top|left|right|bottom|margin[\w-]*|padding[\w-]*)\b|transition-\[(?:width|height|top|left|margin|padding)/i.test(line) ? "layout property in transition" : null),
  },
];

// Project level rules run once over everything scanned.
const projectRules = [
  {
    id: "no-reduced-motion",
    source: "added",
    level: "warn",
    sign: "Motion without a reduced motion fallback",
    fix: "Add prefers-reduced-motion (or motion-reduce: in Tailwind, useReducedMotion in Framer) and drop entrances and loops there",
    test(files) {
      let moving = null;
      let guarded = false;
      for (const { file, text } of files) {
        if (/prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion|reducedMotion/.test(text)) guarded = true;
        if (!moving) {
          const m = /@keyframes|\banimate-(?!none)[a-z-]+|animation:\s*(?!none)|\bmotion\.\w+|framer-motion|gsap/.exec(text);
          if (m) moving = { file, line: text.slice(0, m.index).split("\n").length, detail: m[0] };
        }
      }
      return moving && !guarded ? moving : null;
    },
  },
];

// ---------- scan ----------

function walk(target, out) {
  const stat = statSync(target, { throwIfNoEntry: false });
  if (!stat) fail(`"${target}" does not exist`);
  if (stat.isFile()) {
    if (EXTENSIONS.has(extname(target).toLowerCase())) out.push(target);
    return;
  }
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith(".")) walk(join(target, entry.name), out);
    } else if (entry.isFile() && EXTENSIONS.has(extname(entry.name).toLowerCase()) && !/\.min\.(?:js|css)$|\.d\.ts$|\.test\.|\.spec\./.test(entry.name)) {
      out.push(join(target, entry.name));
    }
  }
}

const files = [];
for (const p of paths) walk(resolve(p), files);

const active = (rule) => LEVELS[rule.level] >= LEVELS[min] && (!only || only.has(rule.id)) && !skip.has(rule.id);
const findings = [];
const loaded = [];
for (const file of files) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (error) {
    fail(`cannot read ${file}: ${error.message}`);
  }
  if (text.length > 2_000_000) continue;
  loaded.push({ file, text });
  const lines = text.split("\n");
  lines.forEach((line, index) => {
    if (line.length > 2000 || /unslop-ok/.test(line)) return;
    for (const rule of rules) {
      if (!active(rule)) continue;
      const detail = rule.test(line);
      if (detail) findings.push({ rule: rule.id, level: rule.level, source: rule.source, file: relative(process.cwd(), file), line: index + 1, detail, sign: rule.sign, fix: rule.fix });
    }
  });
}
for (const rule of projectRules) {
  if (!active(rule)) continue;
  const hit = rule.test(loaded);
  if (hit) findings.push({ rule: rule.id, level: rule.level, source: rule.source, file: relative(process.cwd(), hit.file), line: hit.line, detail: hit.detail, sign: rule.sign, fix: rule.fix });
}

// ---------- report ----------

findings.sort((a, b) => LEVELS[b.level] - LEVELS[a.level] || a.rule.localeCompare(b.rule) || a.file.localeCompare(b.file) || a.line - b.line);
const counts = { error: 0, warn: 0, info: 0 };
for (const f of findings) counts[f.level]++;

if (json) {
  console.log(JSON.stringify({ files: files.length, counts, findings }, null, 2));
} else if (!findings.length) {
  console.log(`unslop detect: ${files.length} files, no findings at ${min} or above`);
} else {
  let current = null;
  for (const f of findings) {
    if (f.rule !== current) {
      current = f.rule;
      const group = findings.filter((x) => x.rule === f.rule).length;
      console.log(`\n[${f.level}] ${f.rule}: ${f.sign} (${group})\n  fix: ${f.fix}\n  source: ${f.source}`);
    }
    console.log(`  ${f.file}:${f.line}  ${String(f.detail).slice(0, 80)}`);
  }
  console.log(`\nunslop detect: ${files.length} files, ${counts.error} error, ${counts.warn} warn, ${counts.info} info`);
  console.log("A grep finds the floor, not the ceiling: hierarchy, nested cards, icon tiles and the template look still need the rendered screen.");
}
process.exit(findings.length ? 2 : 0);
