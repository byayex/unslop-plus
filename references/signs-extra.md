# More signs of slop

Read this together with [signs.md](signs.md) during the audit. Each line pairs the sign with its fix. Signs marked `detect` are also found by `scripts/detect.mjs`.

Every line ends with where the sign comes from, so you can tell borrowed rules from new ones:

- `[unslop]` Damir Sokolovsky's original skill
- `[impeccable]`, `[anthropic]`, `[samber]`, `[superdesign]`, `[design-slop]` other anti-slop skills, credited in [CREDITS.md](../CREDITS.md)
- `[added]` in none of the sources, added in this adaptation

The sign is taken from the source. The fix is worded to fit unslop's passes.

## Components

- A colored stripe down one side of a card or callout, like `border-l-4 border-indigo-500` (`detect: side-tab`) → a status dot, a soft tint, or nothing. The card edge stays a hairline [impeccable] [samber]
- Cards nested inside cards, each with its own border, radius and padding → one surface. Group the inner content with space or a hairline divider [impeccable]
- A rounded square icon tile above every heading or in every feature card → drop the tiles. One line icon inline with the label at most, or nothing [impeccable]
- A hairline border and a soft drop shadow stacked on the same element (`detect: border-and-shadow`) → one of them. A hairline on dark themes, a small neutral shadow on light ones [samber] [impeccable]
- A border of 2px or more on a rounded card, panel or callout (`detect: thick-border-rounded`) → in order of preference: whitespace, a 1px hairline, a tint, elevation [design-slop]
- Card soup, where every piece of content sits in its own box → let most content sit on the page. Cards only for things that are really separate objects [design-slop]
- One uniform gap everywhere, so nothing reads as a group → smaller space inside groups, bigger between them (see the Spacing pass) [samber]
- Numbered section labels like `01 / Features` on a page that is not a sequence → plain headings. Numbers only for real steps [impeccable] [anthropic]
- Number columns aligned center or left in a table → right aligned with tabular figures [samber]
- A pulsing dot or ticker on data that is not live (`detect: looping-motion`) → static. Keep the pulse only for a real live status [impeccable] [samber]

## Type

- A big italic serif display headline on a product that is neither editorial nor literary → the interface family, or an upright display face chosen for the character [impeccable]
- A single word in the headline picked out in the accent, italic or a gradient → the whole headline in one color. Emphasis comes from what the sentence says [anthropic]
- Monospace on every label and number as a shortcut to "technical" → mono only where figures need to line up or the product really is code [anthropic]
- A small eyebrow above every heading, like `FEATURES` or `HOW IT WORKS` → drop it. The heading says what the section is [anthropic] [impeccable]

## Copy

- Em dashes scattered through interface copy (`detect: em-dash`) → a period, a comma or a colon. Em dashes belong in long prose, if anywhere [superdesign]
- An arrow glyph on every link and button, like `Learn more →` (`detect: arrow-link`) → let the label carry the action. An arrow only where direction means something, like next and back [anthropic]
- Meta strings glued with middle dots, like `5 min read · Design · 2 days ago` (`detect: middot-meta`) → fewer facts, separated by layout instead of punctuation [anthropic]
- Errors that apologize, like `Oops! Something went wrong 😢` → what happened and what to do next, like `Could not save. Check your connection and try again` [anthropic]
- Buttons that do not name the action, like `Submit` or `Continue` everywhere → the verb and object, like `Save changes` or `Send invoice` [anthropic]

## States

- Only the happy path exists. No loading, empty or error state, so a new account shows a blank page or `undefined` → design all three, see [states.md](states.md) [design-slop]
- Skeletons that shimmer forever, or a spinner for something that takes 80ms → a skeleton without shimmer, or nothing for fast actions [added]
- Mobile that only stacks the desktop layout, with the dense table squeezed down → a simpler mobile version with fewer columns and the key action within thumb reach [design-slop]
- Dark mode made by inverting the light palette → its own ramp with surface steps, see the Color pass [samber]

## Fresh template looks

Cleaned up screens drift toward a new default when nobody decides. These are what slop looks like after the purple is gone. They are not wrong in themselves. They are wrong when the product did not choose them.

- Cream or beige background with a terracotta or rust accent, near #D97757, on a product whose world is not warm craft → a ramp and accent from the product's own world [anthropic]
- Near black (#0B0B0B, #111) with an acid green, lime or vermilion accent and mono labels → the same check: does the world call for it [anthropic]
- Broadsheet look, hairlines everywhere, zero radius, serif headlines, on a product that is not editorial → radius and type from the character [anthropic]
- SaaS kit, every card the same radius with the same grey shadow and the same padding → varied sizes and a clear lead element [anthropic]
- Bento grid of equal rounded tiles, each with an icon, a title and one line → fewer things, one of them leading [unslop]
- Over-cleaned: one sans, no texture, no numbers, grey hairlines everywhere, after a cleanup removed the devices the site was known by. Tidy and anonymous → bring the devices back in their restrained form, see [identity.md](identity.md) [added]

## unslop's own template look [added]

The individual parts are flagged as template chrome by [anthropic] (mono data labels, near black). Applying that to unslop's own defaults is new here.

unslop has a house style of its own, and a run that follows the defaults without the direction lands on it. Watch for this combination:

- graphite ramp, Geist or Inter, muted mono meta in 12px, an off white primary button on dark, one accent on the key figure, a smooth line chart with one highlighted series

Each of these is a good default on its own. All of them together, on a product whose world is warm, bright, playful or physical, is the next template. When the audit after the passes reads like this list, go back to the direction and let the world change at least the ramp tint, the type and the moment.

---

Adapted for unslop. unslop is by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Sources for these signs are in [CREDITS.md](../CREDITS.md).

[unslop]: https://heydamir.design/unslop
[impeccable]: https://github.com/pbakaus/impeccable
[anthropic]: https://github.com/anthropics/skills/tree/main/skills/frontend-design
[samber]: https://github.com/samber/cc-skills/tree/main/skills/frontend-design-deslop
[superdesign]: https://github.com/cskwork/superdesign-skill
[design-slop]: https://github.com/wpgaurav/design-slop
[added]: ../CREDITS.md#added
