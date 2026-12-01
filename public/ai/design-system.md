# FrontEndFusion design system

> The look is calm, editorial, green, and high-contrast. It should feel like a well-made manual, not a SaaS landing page.

## 1. Tokens

Tokens live in `src/app/globals.css` as CSS custom properties on `:root` / `[data-theme="light"]` and `[data-theme="dark"]`. **Never hard-code a colour** in a component; use the token.

### Core palette

| Token | Light | Dark | Use |
|---|---|---|---|
| `--primary` | `#16a34a` | `#22c55e` | primary action, focus, highlights |
| `--secondary` | `#16a34a` | `#4ade80` | links, secondary accents |
| `--accent` | `#15803d` | `#16a34a` | deeper accent |
| `--bg` | `#f7faf7` | `#0a0f0a` | page background |
| `--bg-card` | `#ffffff` | `#111711` | cards, panels |
| `--bg-subtle` | `#eef5ee` | `#161f16` | quiet surfaces |
| `--text` | `#0b1f12` | `#f0fdf4` | body text |
| `--text-muted` | `#4b5563` | `#9ca3af` | secondary text |
| `--border` | `#dce7dc` | `rgba(255,255,255,.12)` | borders and dividers |
| `--code-bg` | `#eef5ee` | `#0f170f` | code blocks |

### Shape and depth

| Token | Value | Use |
|---|---|---|
| `--radius` | `16px` | cards, panels |
| `--radius-sm` | `10px` | buttons, small surfaces |
| `--shadow` | soft green-tinted | resting cards |
| `--shadow-lg` | larger soft shadow | hover / elevated |

### Typography

| Role | Font | Notes |
|---|---|---|
| Display | Space Grotesk | headings, numbers, UI titles |
| Body | Geist | prose, labels |
| Accent | Instrument Serif | editorial pull quotes, occasional emphasis |
| Code | Geist Mono | code, tags, metadata |

Headings use `font-family: var(--font-display)`, `letter-spacing: -0.025em`, `line-height: 1.12`, `text-wrap: balance`. Body uses `text-wrap: pretty`.

### Spacing and layout

- Base spacing unit: Tailwind's `0.25rem` scale (4px).
- Page shell: `.wrap` (max width) + `.page` (vertical rhythm).
- Section gaps: `2.5rem`–`4rem`; do not stack cards tighter than `1rem`.
- Content measure: 65–75 characters per line for prose.
- Breakpoints: mobile-first; check 320px, 640px, 900px, 1200px.

### Motion

- Use short transitions (150–300ms) and `ease-out`.
- Only animate `transform` and `opacity` for performance.
- Respect `prefers-reduced-motion`; the shared styles already reduce animation.
- Do not add looping decorative motion to content pages.

## 2. Surfaces and patterns

### `.hub-card`
A card with a background, border, radius, shadow, and hover lift. Use for a **small number of choices** (3–6), not every list item.

### `.rows` / `.row`
The preferred pattern for long lists: title, description, meta, chevron. Use for technologies, lessons, roadmaps, projects, library results.

### `.chips` / `.chip`
Compact metadata and filters. Use for tags, levels, domains, and quick actions. Keep labels short.

### `.btn` / `.btn--primary` / `.btn--ghost`
Actions. Primary for the single main action on a page; ghost for secondary navigation.

### `.tsec`
Technology page section: heading + content with a consistent vertical rhythm. Do not invent a new section wrapper.

### `.pg*`
Playground: editor, preview, tabs, run/copy/reset, console. Use the existing `Playground` component; do not build a second editor.

### `.ai*`
Assistant panel. Use the existing assistant components and `AIProvider` abstraction.

### `.doc-body`
MDX prose. Headings, lists, tables, code, blockquotes, links, and images are already styled. Add content, not new wrappers.

## 3. Do / don't

**Do**

- Use one `<h1>` and a clear section hierarchy.
- Use `var(--...)` tokens and the shared classes.
- Prefer flat lists and generous whitespace.
- Use the green palette sparingly for emphasis, not as a wash.
- Keep borders visible in both themes.
- Use real content and real examples.

**Don't**

- Hard-code hex colours, box shadows, or font stacks.
- Add a second design system, CSS-in-JS runtime, or component library.
- Use purple/blue gradient soup or generic "AI" visuals.
- Put every item in a card.
- Use tiny grey text below 12px for essential information.
- Use animation as a substitute for hierarchy.
- Add a hero section to an inner page that already has `PageHeader`.

## 4. Accessibility

- Contrast: body text and UI labels must meet WCAG AA in both themes.
- Focus: use `:focus-visible`; never remove the outline without a replacement.
- Forms: visible labels, `aria-describedby` for hints/errors, no placeholder-only labels.
- Landmarks: `header`, `nav`, `main`, `footer`; one `main` per page.
- Motion: respect reduced motion.
- Tables: caption + `scope`; avoid layout tables.
- Images: meaningful `alt`; decorative icons `aria-hidden="true"`.

## 5. Theme rules

- `data-theme` lives on `<html>`.
- `ThemeToggle` and the inline boot script in `layout.tsx` own the theme.
- `localStorage` key: `ffe-theme`.
- New components must work in both light and dark; test both.
- Element selectors (`body`, `a`) live in `@layer base` so Tailwind utilities can override them.
