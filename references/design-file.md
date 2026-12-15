# The design file

Sources: keeping the design context in a file that every later run reads comes from [impeccable] (PRODUCT.md and DESIGN.md) and [samber] (DESIGN.md). The five direction lines are [unslop]. The location, the timing and the template below are [added], including the Identity section from the [identity check](identity.md). See [CREDITS.md](../CREDITS.md).

A direction that lives only in one conversation is lost by the next screen, and the second screen gets a direction of its own. Keep it in the project instead, so every run on the same product starts from the same decisions.

## Where

`unslop/DESIGN.md` at the project root, next to any snapshots. If the project already has a `DESIGN.md`, a `PRODUCT.md` or a design tokens file, read that first and use it instead of making a new file. Add a short unslop section to it only if the user agrees.

## When

- **Start of a run.** If the file exists, read it before the audit. Its direction is the direction. Show it to the user with the audit instead of writing new lines, and ask only whether it still holds.
- **After the direction is confirmed.** Write the file if it does not exist yet.
- **End of a run.** Update the tokens and the decisions that changed. Keep the file short. It is a reference, not a diary.

When the user wants a different direction, rewrite the file and note in the report which screens were done under the old one.

## Template

```markdown
# Design

Kept by unslop. Read before changing any screen.

## Direction
- Product: <what it does and for whom, one sentence>
- Character: <two or three concrete words>
- World: <the place or material it belongs to>
- Moments: <where rich color and craft go>
- Signature: <the one detail only this product has>

## Identity
- <a device the site is recognized by>: <keep | restrain to ... | remove>, <where it lives>

## Tokens
- Neutral ramp: <name or base values, light and dark>
- Accent: <hex>, text on it <hex>, used for <what>
- Type: <interface family>, <partner and where it is used>
- Radius: controls <n>, cards <n>, panels <n>
- Motion: <easing>, <durations>

## Decisions
- <a decision and why, like "No mono labels: the world is paper, not terminal">

## Screens
- <screen or route>: <full | polish | no slop>, <date>
```

---

Adapted for unslop. unslop is by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0.

[unslop]: https://heydamir.design/unslop
[impeccable]: https://github.com/pbakaus/impeccable
[samber]: https://github.com/samber/cc-skills/tree/main/skills/frontend-design-deslop
[added]: ../CREDITS.md#added
