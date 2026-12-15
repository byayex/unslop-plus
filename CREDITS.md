# Credits

## The skill this is built on

**unslop** by Damir Sokolovsky ([@heydamir](https://x.com/heydamir), [heydamir.design/unslop](https://heydamir.design/unslop)), licensed under [CC BY 4.0](LICENSE).

The method in this repository is his: the five line direction, the nine passes in order, the heavy, light and no slop modes, the tokens, the signs list, the visuals guide, the RTL and CJK references, the snapshot script and the story video. This repository is an adaptation of it. CC BY 4.0 asks that adaptations say what changed, which is listed below. Damir does not endorse this adaptation.

## Skills that rules and ideas were taken from

Every rule in the repository ends with one or more tags, each a link to its source. Only ideas and signs were taken from the skills below. No text or code was copied: every rule is reworded to fit unslop's passes, and both scripts are new code. The tag in brackets is how each source is marked throughout the repository.

| Tag | Skill | Author | License | What came from it |
| --- | --- | --- | --- | --- |
| `[unslop]` | [unslop](https://heydamir.design/unslop), [@heydamir](https://x.com/heydamir) | Damir Sokolovsky | CC BY 4.0 | The whole base skill, see above |
| `[impeccable]` | [impeccable](https://github.com/pbakaus/impeccable), [impeccable.style](https://impeccable.style) | Paul Bakaus | Apache-2.0 | A deterministic detector (`npx impeccable detect`); a persistent PRODUCT.md and DESIGN.md; the side tab, nested cards, icon tile, hero eyebrow chip, numbered section labels, pulsing dot, italic serif display and thin border with wide shadow signs |
| `[anthropic]` | [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Anthropic | see its repository | The fresh template looks (cream with terracotta, near black with acid green, broadsheet hairlines with zero radius, SaaS card kit); template chrome (tracked eyebrows, middle dot meta strings, mono data labels, near black #0B0B0B, arrows on links); one accented word in a headline; errors that apologize; buttons that do not name the action |
| `[samber]` | [frontend-design-deslop](https://github.com/samber/cc-skills/tree/main/skills/frontend-design-deslop) | samber | MIT | A DESIGN.md as the durable output; a self audit "as if seeing it for the first time"; choosing outside the designer instead of self picking; side tab borders; hairline plus diffuse shadow; blob rounding; pulsing dots on things that are not live; one uniform spacing value as a tell; dark mode not inverted; numeric columns not centered; 24px minimum targets |
| `[superdesign]` | [superdesign-skill](https://github.com/cskwork/superdesign-skill) | cskwork | see its repository | An executable anti slop gate that prints file and line with a per line waiver; a WCAG contrast gate; a render gate; a critic the designer cannot overrule; the em dash, AI purple, bounce easing and placeholder name detectors |
| `[design-slop]` | [design-slop](https://github.com/wpgaurav/design-slop) | Gaurav Tiwari | see its repository | No thick border on a rounded card, with whitespace, hairline, tint, then elevation as the order of preference; card soup; missing loading, empty and error states; mobile that only stacks the desktop layout |

Also looked at, nothing taken: [design-anti-patterns](https://tessl.io/registry/skills/github/Jamie-BitFlight/claude_skills/design-anti-patterns/review) by Jamie-BitFlight (Uncodixfy rules), and the text and code skills that share the name unslop, such as those by [popey](https://tessl.io/registry/skills/github/popey/claude-code-skills/unslop--unslop), [michael-denyer](https://skills.sh/michael-denyer/pstack-claude/unslop) and [hugorcd](https://www.skills.sh/hugorcd/skills/unslop).

`[wcag]` marks values from the [Web Content Accessibility Guidelines](https://www.w3.org/TR/WCAG22/).

## `[added]`

Rules tagged `[added]` come from none of the sources above. They were written for this adaptation and have not been tested as widely as the rest. They are:

- **unslop's own template look**, in `references/signs-extra.md`. It applies the template chrome list from `[anthropic]` to unslop's own defaults.
- **Skeletons without shimmer, and no spinner for fast actions**, in `references/signs-extra.md`.
- **Most of `references/states.md`**: how each of the four states looks, the 300ms threshold, the focus ring size and offset, the skip link exception, focus order, 44px touch targets, 8px between touch targets, scrims on images, the lighter accent in dark mode, themed images, and the whole reduced motion section.
- **The when, the how and the seven questions** of the reviewer brief in `references/review.md`.
- **The location, the timing and the template** of `unslop/DESIGN.md` in `references/design-file.md`.
- **In `scripts/detect.mjs`**:
  - the `half-step`, `focus-removed` and `no-reduced-motion` rules
  - the hype words elevate, unleash, empower and leverage
  - the `HOT` badge
  - every regex and threshold in every rule, whatever the sign's source
- **In `scripts/contrast.mjs`**: rendering the page, compositing translucent backgrounds, and listing text over images as unmeasured.
- **The identity check**, `references/identity.md`, with its step in `SKILL.md`, question 8 in the review brief, the Identity section of the design file, the over-cleaned sign and a checklist item. It comes from a real run where a polish pass removed a site's grid, numbering and mono voice, and a blind review ranked the result the most polished but the most anonymous.
- **In `SKILL.md`**: putting the detect counts before and after and the reviewer's answers into the report, the reduced motion line in the Motion pass, and the note that the scripts do not count toward the render limit.

## Changes made to Damir's files

- `SKILL.md`:
  - an adaptation note under the credit
  - a new step 1 (read the design file) and a new step 8 (review); the steps are renumbered 1 to 10
  - the Audit step runs `detect.mjs` and reads `signs-extra.md`
  - the Direction step writes `unslop/DESIGN.md`
  - the Check step runs `detect.mjs` and `contrast.mjs` and checks states
  - the Report step adds counts, review answers and the design file update
  - two lines in the Details pass, one in the Motion pass, one note on the render limit
  - ten checklist items

  Every line, Damir's and added, carries a source tag.
- `references/signs.md`: every sign tagged `[unslop]`, and a source line under the title. The signs themselves are unchanged.
- `references/tokens.md`, `visuals.md`, `effects.md`, `refs.md`, `rtl.md`, `cjk.md`: one source line under the title, and the link definition for `[unslop]` at the end. Nothing else changed.
- In `SKILL.md`, every line of Damir's is tagged `[unslop]`, and lines that mix his text with additions carry a tag after each part.
- New files: `CREDITS.md`, `README.md`, `.gitignore`, `references/identity.md`, `references/signs-extra.md`, `references/states.md`, `references/review.md`, `references/design-file.md`, `scripts/detect.mjs`, `scripts/contrast.mjs`.
- Unchanged: `LICENSE`, `agents/openai.yaml`, the reference images, `scripts/snapshot.mjs`, `scripts/story.mjs`, `scripts/story-path.mjs`.
