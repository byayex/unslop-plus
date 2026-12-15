# unslop (adapted)

An agent skill that turns vibecoded, AI looking UI into a designed interface with its own character. It is built on [unslop by Damir Sokolovsky](https://heydamir.design/unslop), CC BY 4.0, with additions taken from other anti-slop skills. Every rule is tagged with a link to where it came from: `[unslop]` for Damir's original, `[impeccable]`, `[anthropic]`, `[samber]`, `[superdesign]` and `[design-slop]` for other skills, and `[added]` for rules that came from none of them. See [CREDITS.md](CREDITS.md).

## What the adaptation adds

- **`scripts/detect.mjs`**, a dependency free static scan for 35 slop signs. It prints file and line and exits with 2 when it finds something. A run uses it to count slop before and after.
- **`scripts/contrast.mjs`**, which measures WCAG contrast. It checks one pair, or every text element on a rendered page through Playwright.
- **`references/signs-extra.md`**, more signs, including the fresh template looks a cleaned up screen drifts into and unslop's own template look.
- **`references/states.md`**, rules for loading, empty and error states, focus, targets, contrast, reduced motion and dark mode.
- **`references/review.md`**, an independent review by a fresh subagent before the report.
- **`references/identity.md`**, an identity check before the passes: list what the site is recognized by, and restrain those devices instead of removing them.
- **`references/design-file.md`**, which keeps the direction in `unslop/DESIGN.md` so every screen of a product follows the same decisions.

## Install

Copy or link this folder into a skills directory as `unslop`, for example:

```sh
ln -s "$PWD" ~/.claude/skills/unslop               # personal
ln -s "$PWD" <project>/.claude/skills/unslop       # one project
```

## Scripts

```sh
node scripts/detect.mjs src/                       # warn and error
node scripts/detect.mjs src/ --min info --json     # everything, as JSON
node scripts/detect.mjs src/ --brand '#6d28d9'     # a real violet brand is not slop
node scripts/contrast.mjs '#85858b' '#141415'      # one pair
node scripts/contrast.mjs http://localhost:3000    # every text element on a page
```

Waive one line with a comment containing `unslop-ok`, ideally with the reason. `contrast.mjs` page mode, `snapshot.mjs` and `story.mjs` need Playwright: `npm install -D playwright && npx playwright install chromium`. `contrast.mjs` also accepts `@playwright/test`.

`detect.mjs` exits 0 when clean, 2 on findings and 1 when the scan fails, so it can run in CI or a pre-commit hook.

## License

[CC BY 4.0](LICENSE). Keep the credit to Damir Sokolovsky ([@heydamir](https://x.com/heydamir)) and the list of changes in [CREDITS.md](CREDITS.md) in any copy.
