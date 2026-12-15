# Independent review

Sources: a reviewer that the designer cannot overrule comes from [superdesign] and [samber], and reading the result "as if seeing it for the first time" comes from [samber]. The name swap question is unslop's own template check [unslop]. Question 8, on identity lost against the original, is [added], see [identity.md](identity.md). The when, the how and the seven questions in the brief are [added]. See [CREDITS.md](../CREDITS.md).

The model that made the screen is the worst judge of whether it still looks like a template, because it remembers what it meant. Before the report, get a second look from someone who only sees the result.

## When

- After the Check step of every full run and every polish run. Skip it for a no slop verdict.
- At most one review and one round of fixes per run. Fix what the reviewer finds, then report. Do not loop.

## How

If you can start a subagent, start a fresh one, not a fork, so it does not inherit your reasoning. Give it only:

1. The final screenshot (or the path to it), and the original screenshot if you have one.
2. The five direction lines.
3. The output of `scripts/detect.mjs` and `scripts/contrast.mjs` on the result.
4. The brief below, unchanged.

Do not give it your audit, your pass notes or what you think is good about the result.

If you cannot start a subagent, do the review yourself in a separate step: look only at the screenshot and the direction, as if seeing the screen for the first time, and answer the same questions before rereading your own notes.

## Brief

```
You are reviewing a redesigned screen. You did not make it. You have a
screenshot, the five line design direction it was meant to follow, and the
output of two automated checks.

Answer each question with yes or no, then one line of evidence from the
screenshot. Be specific: name the element and where it is.

1. Name swap. If the product name were replaced with a competitor's, would
   the screen still fit? Which elements are specific to this product?
2. Direction. Does the screen show the World, Moments and Signature from the
   direction? Which line is weakest on screen?
3. One bright element. Is there exactly one place that carries rich color and
   craft, with quiet chrome around it? Or none, or several competing?
4. Leftover slop. Any glow, gradient, emoji, tracked uppercase label, heavy
   heading, pulsing element, nested card, side stripe or icon tile left?
5. New template. Does it read as a known default look, like cream with
   terracotta, near black with acid green, a SaaS card kit, a bento grid, or
   graphite with mono labels everywhere? Name it if so.
6. Hierarchy. What does the eye land on first, second and third? Is that the
   right order for what the product is for?
7. States and access. From the checks: any contrast failures, missing focus
   styles or motion without a reduced motion fallback?
8. Identity. If you have the original screenshot: what made the original
   recognizable, and is it still there? Did the redesign trade character
   for tidiness? Name each device that was lost and say whether it should
   come back, and in which form.

Then list at most five fixes, most important first, each with the exact
element and the exact change. Do not suggest new features or new content.
```

## After

- Fix what the review found, as long as it follows the direction and the rules in SKILL.md. If the reviewer suggests something that breaks a rule, keep the rule.
- Put the reviewer's answers to questions 1, 5 and 8 in the report, with what you changed because of them.

---

Adapted for unslop. unslop is by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0.

[unslop]: https://heydamir.design/unslop
[samber]: https://github.com/samber/cc-skills/tree/main/skills/frontend-design-deslop
[superdesign]: https://github.com/cskwork/superdesign-skill
[added]: ../CREDITS.md#added
