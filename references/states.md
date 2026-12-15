# States and access

A screen that only works on the happy path is a mockup. These rules apply in the Details and Motion passes and in the check. Values build on [tokens.md](tokens.md).

Each rule ends with its source: `[unslop]` for Damir Sokolovsky's original skill, `[impeccable]`, `[anthropic]`, `[samber]`, `[superdesign]` or `[design-slop]` for the skills credited in [CREDITS.md](../CREDITS.md), and `[added]` for rules that come from none of them and were added in this adaptation. `[wcag]` marks values taken from the Web Content Accessibility Guidelines.

## Every data view has four states

Missing loading, empty and error states are a sign of slop in [design-slop]. How each state should look is [added], except where marked.

- **Loaded.** The designed screen.
- **Loading.** A skeleton in the shape of the real content, in the raised surface color, without shimmer. Anything that finishes in under about 300ms shows nothing at all. Buttons that start work show a quiet inline spinner and keep their width. [added]
- **Empty.** Says what will appear here and offers the one action that fills it, like `No invoices yet` and `Create invoice`. [added] An empty state is one of the few places in an app where a generated image or an object from the world may live, see the Visuals pass. [unslop]
- **Error.** Says what happened and what to do, in plain words, without apology or emoji, like `Could not load payments. Try again`. [anthropic] Keep the layout, so the error replaces the content, not the page. [added]

When the project has no code for these states, build them with the same components, or list them in the report as missing. [added]

## Focus and keyboard

- Every interactive element has a visible `:focus-visible` ring. [unslop] Make it 2px, in the accent or the primary text color, offset 2px from the edge. [added] Never `outline: none` without a replacement. [added]
- A `tabindex="-1"` target for a skip link may drop the outline, because only scripts focus it. [added]
- Focus order follows reading order. Custom controls use real buttons and inputs underneath. [added]

## Targets

- Interactive targets are at least 24 by 24px. [samber] [wcag] On touch they are 44 by 44px. [added] [wcag] A 16px icon button gets padding or an invisible hit area to reach that size. [added]
- Adjacent targets keep at least 8px between them on touch. [added]

## Contrast

- Body text reaches 4.5 to 1. [unslop] [wcag] Large text (24px, or 18.66px at 600 and up) reaches 3 to 1, and so do icons and control borders that carry meaning. [added] [wcag]
- Measure, do not guess. [superdesign] Use `node <skill folder>/scripts/contrast.mjs '#fg' '#bg'` for one pair, or `node <skill folder>/scripts/contrast.mjs <url or file>` to check every text element on the rendered page.
- Muted text is for meta only and still reaches 4.5 to 1 on its surface. [unslop]
- Text on images and gradients cannot be measured by the script. Look at it, and put it on a calm part of the image [unslop] or behind a quiet scrim. [added]

## Reduced motion [added]

None of the sources asks for this. It was added because unslop allows an entrance on load and tweened numbers without saying what happens for people who turn motion off.

- Every entrance, loop and parallax has a `prefers-reduced-motion: reduce` fallback that removes it. In Tailwind use `motion-safe:` or `motion-reduce:`, in Framer Motion `useReducedMotion`.
- Under reduced motion keep color and opacity changes, drop movement, and show the final state straight away.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
}
```

## Dark mode

- Dark mode is its own ramp, not the light palette inverted. [samber] Surfaces step up in lightness as they rise, and shadows mostly give way to hairlines. [unslop] The accent may need a lighter shade to keep contrast. [added]
- Images and illustrations get versions or treatments for both themes when they carry a light or dark background. [added]

## Tables and numbers

- Numeric columns align right with `tabular-nums`, and their headers align the same way. [samber] [unslop]
- Header row, hovered row, selected row and the focused row each read apart. [unslop]

---

Adapted for unslop. unslop is by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Sources in [CREDITS.md](../CREDITS.md).

[unslop]: https://heydamir.design/unslop
[anthropic]: https://github.com/anthropics/skills/tree/main/skills/frontend-design
[samber]: https://github.com/samber/cc-skills/tree/main/skills/frontend-design-deslop
[superdesign]: https://github.com/cskwork/superdesign-skill
[design-slop]: https://github.com/wpgaurav/design-slop
[added]: ../CREDITS.md#added
[wcag]: https://www.w3.org/TR/WCAG22/
