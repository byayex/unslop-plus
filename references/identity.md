# Identity check [added]

Source: [added]. This check comes from a real run. A polish pass on a studio website removed a graph-paper grid, numbered labels and mono data labels because each one appears on the signs lists. On that site they were the identity. A blind review by a fresh reviewer ranked the polished result the most craftful and the most anonymous: "swap the logo and it is any tidy B2B SaaS site". Most of the removed devices had to be restored in a narrower form.

The signs lists say what slop usually looks like. They cannot know which of those devices a particular site chose on purpose and uses well. This check finds those devices before the passes run, so the passes restrain them instead of deleting them.

## When

In every full run and every polish run, after the audit and before the direction, as part of step 5. Skip it for a no slop verdict, which changes nothing anyway.

## How

1. **List the devices.** Look at the original render and write three to six things that make it recognizable, the ones you would describe to someone who has to pick this site out of a lineup. Look for recurring visual devices: a texture or pattern, a type voice (a display face, mono, a serif), numbering or counters, a shape language, a kind of illustration or demo, a color used in a specific way, a motion that shows the product. Each line says what it is and where it appears.
2. **Split form from device.** For each device, compare it with the signs lists. A sign is usually a device in a slop form: a grid on the whole page behind glows, not a grid inside a product stage; mono on every label at 12px, not mono for figures and code; numbers on things that are not steps, not an index you navigate by. Write the slop form you found, if any.
3. **Decide per device.** There are three outcomes, in order of preference:
   - **Keep.** The device is used well. Leave it alone.
   - **Restrain.** Keep the device, remove only its slop form: scope it to one place, make it quieter, give it one job. This is the default when a device matches a sign.
   - **Remove.** Only when the device has no form that is not slop here, like glows or gradient text, or when the user asks.

   Restrain before you remove. Removing a device the site was known by is a redesign, not a polish.
4. **Show it with the direction.** Put the list and the decisions in front of the user together with the audit and the five direction lines, and wait for the same answer. The Signature line of the direction often comes straight from this list.
5. **Record it.** Write the list into the Identity section of `unslop/DESIGN.md`, so a later run does not strip what this run kept.

## Check after the passes

Compare the original and the result side by side, the same section in each.

- For every device on the list: is it still there, in the form you decided?
- **The swap test, both ways.** Would the original still read as this company with the name swapped out? Would the result? If the original passes and the result fails, the run removed identity. Restore the devices in their restrained form before the report.
- Give the original screenshot to the reviewer in the [independent review](review.md), so question 8 can be answered.

## Examples of restraining

| Device | Slop form | Restrained form |
| --- | --- | --- |
| Graph-paper grid | Across the whole page, behind glows | Only inside the stage around a product demo |
| Mono type | Every label, eyebrow and caption at 12px | Figures, code, domains and index numbers only |
| Numbering | 01 to 05 on cards that are not steps | An index you navigate by, or real process steps |
| Accent color | Tinted tiles behind every icon | One place where it helps scanning, like check marks in a long list |
| Arrows | On every link, button and card corner | On text links so they read as links, ↗ for external |
| Eyebrow labels | Uppercase tracked mono over every heading | Sentence case in the interface family, where they orient |

These are examples of the shape of an answer. Decide from the site in front of you.

---

Adapted for unslop. unslop is by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Sources in [CREDITS.md](../CREDITS.md).

[added]: ../CREDITS.md#added
