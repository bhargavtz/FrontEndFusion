# FrontEndFusion components

> Reuse these before building anything new. The site is a curriculum; consistency is the feature.

## Page shell

| Component / class | Use |
|---|---|
| `.wrap` | max-width page container |
| `.page` | vertical page rhythm |
| `PageHeader` (`src/components/page-header.tsx`) | eyebrow, title, description for inner pages |
| `SectionHeading` (`src/components/section-heading.tsx`) | section title + optional description |
| `.crumbs` | breadcrumb list |
| `.page-head` / `.page-head__lead` | article-style header |
| `.tsec` | technology page section wrapper |
| `.doc-layout` / `.doc-main` / `.toc` | docs layout and table of contents |

## Lists and cards

| Pattern | Use |
|---|---|
| `.rows` / `.row` / `.row__main` / `.row__title` / `.row__desc` / `.row__meta` | long lists of technologies, lessons, roadmaps, projects, books |
| `.hub-card` | small set of choices or a highlighted callout |
| `.chips` / `.chip` | filters, tags, domain selectors |
| `.tech-tag` | inline technology tag |
| `.plain-list` | simple bullet list |
| `.steps` | ordered steps, roadmaps, exercises |
| `.qa` + `<details>` | interview questions |
| `.facts` | key/value facts (audience, time, prerequisites) |

**Rule:** if a list has more than ~8 items, use `.rows`, not cards.

## Actions and state

| Component | Use |
|---|---|
| `.btn` / `.btn--primary` / `.btn--ghost` | actions and navigation |
| `LevelPill` / `LevelBadge` | beginner / intermediate / advanced |
| `MarkDone` / `DoneTick` | local progress toggles |
| `ThemeToggle` | light/dark switch |
| `SearchPalette` | ⌘K global search |
| `HeaderNav` | top navigation and mega menus |
| `SiteFooter` | footer |
| `.callout` | one important note |
| `.empty` | empty state |

## Content rendering

| Component | Use |
|---|---|
| `MdxContent` (`src/components/mdx/mdx-content.tsx`) | render MDX bodies with headings, links, tables, code blocks |
| `CodeBlock` | code with a **Code / Preview** toggle for `html`, `css`, `js` |
| `Preview` | wrapper for a live component demo |
| `SourceCode` | show the real source of a component at build time |
| `MarkdownBody` | legacy markdown renderer; prefer `MdxContent` |

Code fences:

- `html` — full page or fragment; previews in a sandboxed iframe.
- `css` — stylesheet; `markup` in data adds a demo target.
- `js` — runnable browser JS.
- `ts`, `tsx`, `bash`, `json` — code only, no preview.

## Playground

`Playground` (`src/components/playground/playground.tsx`) is the only code runner. It provides:

- CodeMirror editor, syntax highlighting, copy selection, reset
- Run with ⌘↵
- Sandboxed preview iframe (`allow-scripts` only)
- Console output
- "Ask AI" integration

Never build a second editor or bypass `src/lib/sandbox.ts`.

## Technologies

`TechnologyBrowser` (`src/components/technology-browser.tsx`) — filterable technology index. Data comes from `src/data/technologies`. Do not hard-code a second list.

## Assistant

- `OpenAssistantButton`, `AssistantPanel`, `LearningContext`
- UI depends on `AIProvider` (`src/lib/ai/types.ts`)
- Providers live in `src/lib/ai/providers/`
- Keys stay in the browser; never log or send them anywhere except the chosen provider

## MDX authoring

Use the existing `MdxContent` component; do not import `react-markdown` directly in new pages.

```mdx
## Example

```html
<button class="btn">Save</button>
```
```

Rules:

- one leading `#` title in the MDX body
- `##` sections; avoid skipping to `####`
- wrap raw tags in backticks in prose
- no raw `<` outside code fences

## Composition rules

1. Start with the page shell and `PageHeader`.
2. Choose the list pattern (`.rows` vs cards) before writing markup.
3. Add content, not new wrappers.
4. Reuse tokens and classes; only add CSS when the pattern genuinely does not exist.
5. Test both themes, 320px width, and keyboard focus.
