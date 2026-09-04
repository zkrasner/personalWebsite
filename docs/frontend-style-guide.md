# Frontend Style Guide

Project-agnostic principles for building consistent, accessible frontends. Copy into any new project and adapt the token values; the rules stay the same.

## Core Principles

1. **Tokens over arbitrary values.** Every color, size, radius, duration, and z-index comes from a named token. If you reach for `text-[#555]` or `rounded-[10px]`, stop and add a token.
2. **Reuse before you create.** Check for an existing component or utility before writing new markup. Three near-duplicate blocks is a signal to extract.
3. **Accessibility is not optional.** WCAG 2.1 AA is the floor, not the ceiling.
4. **Constrain the design surface.** Fewer fonts, fewer sizes, fewer colors. Constraint is what makes a site feel designed.

## Typography

<details>
<summary><strong>Font families: cap at 2</strong></summary>

- One **heading** font (often a serif or display face) and one **body** font (often a humanist sans or transitional serif). That's it.
- A third font is almost always a mistake — it dilutes voice and adds layout shift / bandwidth cost.
- Always include system fallbacks: `"Playfair Display", serif` not `"Playfair Display"`.
- Load via `next/font` (or platform equivalent) to avoid FOUT and keep CLS at 0.

</details>

<details>
<summary><strong>Type scale: define it once, never reach outside it</strong></summary>

Define a fixed, named scale. Disable Tailwind's defaults so accidental `text-[13px]` is impossible:

```css
@theme {
  --text-*: initial; /* clear defaults */
  --text-xs: 0.7rem;
  --text-sm: 0.8rem;
  --text-base: 0.85rem;
  --text-md: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.4rem;
  --text-2xl: 2.5rem;
  --text-3xl: 3.5rem;
  --text-4xl: 5.5rem;
  --text-5xl: 6rem;
}
```

Rules of thumb:

- ~8–11 steps total. More is paralysis; fewer is rigidity.
- Use a consistent ratio (1.2 minor third, 1.25 major third, or 1.333 perfect fourth) so steps feel related.
- If you need a size between two steps, you almost certainly don't — pick one.

</details>

<details>
<summary><strong>Hierarchy via weight + scale, not color</strong></summary>

- `<h1>`–`<h6>` must follow document order; never skip levels for styling reasons.
- Differentiate headings with size + weight + tracking, not color alone (color carries meaning, not hierarchy).
- Body copy in a single weight; reserve bold for genuine emphasis.

</details>

## Color

<details>
<summary><strong>Semantic names, not visual names</strong></summary>

Name colors by **role**, not appearance:

| Good             | Bad             |
| ---------------- | --------------- |
| `--color-ink`    | `--color-black` |
| `--color-paper`  | `--color-cream` |
| `--color-accent` | `--color-red`   |
| `--color-muted`  | `--color-gray`  |
| `--color-rule`   | `--color-line`  |
| `--color-body`   | `--color-444`   |

Why: when you rebrand or theme, the names still make sense. `text-accent` survives a palette swap; `text-red-600` doesn't.

</details>

<details>
<summary><strong>Palette size</strong></summary>

- ~6–10 named tokens for a typical content site. A design system can grow this, but a marketing/portfolio site should stay tight.
- One accent color, used sparingly. If everything is accented, nothing is.
- Verify every text/background pair hits **4.5:1** for body text and **3:1** for large text (WCAG AA). Use a contrast checker — don't eyeball.

</details>

## Spacing, Radius, Motion

<details>
<summary><strong>Use the framework scale; tokenize the exceptions</strong></summary>

- Tailwind's spacing scale (`p-2`, `gap-6`, etc.) is fine — don't override it without reason.
- Any value you'd write as an arbitrary (`rounded-[10px]`, `duration-[250ms]`) becomes a token:
  ```css
  --radius-card: 10px;
  ```
- **Standardize durations.** Pick 2–3 (e.g. `150ms`, `200ms`, `300ms`) and never use a one-off like `250ms` or `350ms`.
- **Standardize z-index.** Use Tailwind's `z-10`/`z-20`/`z-50` etc. Don't invent `z-100`. If you need more layers, document the scale.

</details>

## Reuse: When to Extract

<details>
<summary><strong>The "third time" rule</strong></summary>

- 1 occurrence: inline it.
- 2 occurrences: leave it, watch it.
- 3 occurrences: extract.

Extract to a CSS utility (`@apply`) when the pattern is purely visual; extract to a component when it has structure or behavior.

</details>

<details>
<summary><strong>Common extractions</strong></summary>

Patterns that almost always deserve a name in any project:

- **Focus ring** — every interactive element uses the same ring. One `.focus-ring` utility:
  ```css
  .focus-ring {
    @apply focus-visible:outline-none focus-visible:ring-2
           focus-visible:ring-accent focus-visible:ring-offset-2
           focus-visible:ring-offset-paper;
  }
  ```
- **Card hover** — lift + shadow, identical across cards.
- **Section header** — typographic treatment for section titles.

If you find yourself writing the same 4+ Tailwind classes twice, name it.

</details>

## Accessibility (WCAG 2.1 AA)

<details>
<summary><strong>Non-negotiables</strong></summary>

- **Visible focus** on every interactive element. `focus-visible` (not `focus`) so mouse users aren't bothered.
- **Keyboard navigation** for every interactive element. Custom dropdowns/modals need Esc, arrow keys, and `aria-expanded`.
- **Skip-to-content** link as the first focusable element on every page.
- **Touch targets ≥ 44×44px** on interactive elements (Apple HIG / WCAG 2.5.5).
- **Semantic HTML first.** `<button>` for actions, `<a>` for navigation, `<nav>`/`<main>`/`<footer>` for landmarks.
- **`aria-hidden="true"`** on purely decorative SVGs/icons; **`aria-label`** on icon-only buttons.
- **Heading order** is sequential (`h1` → `h2` → `h3`), no skipping for visual reasons.
- **Color contrast** ≥ 4.5:1 (body) / 3:1 (large text & UI components).
- **`prefers-reduced-motion`** respected on any non-essential animation.

</details>

<details>
<summary><strong>Forms</strong></summary>

- Every input has a visible `<label>` (not just a placeholder).
- Errors announced via `aria-live` and associated with `aria-describedby`.
- Required fields marked with `aria-required` _and_ a visual cue.

</details>

## SEO & Performance Baseline

<details>
<summary><strong>Files every site needs</strong></summary>

- `robots.txt` — allow all (or restrict deliberately) and reference the sitemap.
- `sitemap.xml` (or framework-generated equivalent).
- Custom `404` page that matches site design.
- `<title>` and `<meta name="description">` per route.
- Open Graph + Twitter card meta on shareable routes.

</details>

<details>
<summary><strong>Performance defaults</strong></summary>

- Use the framework's image component (`next/image`, etc.) — never bare `<img>` for content images.
- Self-host fonts via the framework's font loader; preload only the weights you actually use.
- Lazy-load below-the-fold media.
- Audit with Lighthouse before shipping; target 90+ on all four categories.

</details>

## Anti-Patterns to Reject in Review

- Arbitrary Tailwind values (`text-[13px]`, `bg-[#abc123]`, `rounded-[7px]`) when a token exists or could be added.
- A third font family.
- A new color outside the palette.
- A duration or z-index that doesn't match the standardized scale.
- `onClick` on a `<div>` or `<span>`.
- Heading levels chosen for size, not document structure.
- Focus ring removed without a replacement.
- Placeholder-as-label.
- Color as the only signifier of state (error, success, required).

## Adapting to a New Project

1. Copy this file into the new repo's `docs/`.
2. In `globals.css` (or framework equivalent), define the palette, type scale, radius, and durations as tokens.
3. Add the `.focus-ring`, `.card-hover`, and section-header utilities as needed.
4. Reference this doc in `CLAUDE.md` (or `AGENTS.md`) under a "Frontend" section so the agent picks it up automatically.
