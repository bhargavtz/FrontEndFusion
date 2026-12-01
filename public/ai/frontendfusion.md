# FrontEndFusion — AI context

> Read this before changing anything. It is the shortest path to working like a maintainer instead of a generic code generator.

## What this project is

FrontEndFusion is a **Next.js 16 App Router learning platform** for frontend development. It is a static export (`output: "export"`) with:

- 11 domains → 74 technology pages → 221 MDX lessons
- roadmaps, project briefs, practice exercises, interview questions
- a sandboxed code playground and a provider-independent AI assistant
- global search (⌘K), light/dark themes, local progress

The product is a **curriculum**, not a marketing site. Content quality, accuracy, accessibility, and a calm visual system matter more than novelty.

## Non-negotiable rules

1. **Never invent facts.** If a provider API, version, or limit is uncertain, check the official docs and link them. Do not guess.
2. **Never ship placeholders.** No "coming soon", lorem ipsum, empty sections, or fake examples. Omit what you cannot write well.
3. **Data is the source of truth.** Content lives in `src/data` and `content/`. Do not hard-code a list in a page that already has a data file.
4. **Use design tokens, not raw colours.** `var(--bg)`, `var(--text)`, `var(--primary)`, etc. Never hard-code `#16a34a` in a component.
5. **Use the existing primitives.** `.wrap`, `.page`, `.rows/.row`, `.chips`, `.btn`, `.hub-card`, `.tsec`, `.pg*`, `.ai*` before inventing new CSS.
6. **The server is the security boundary.** UI hiding is not authorization. Never put secrets in client code. Never add `allow-same-origin` to the playground iframe.
7. **Verify before claiming done.** Run the build, lint, and content validator; spot-check the touched routes in a browser.
8. **No AI slop.** No generic gradient soup, no invented testimonials, no walls of buzzwords, no duplicated content to fill space. Write specific, useful prose.

## Stack and constraints

| Layer | Choice |
|---|---|
| Framework | Next.js 16 App Router |
| UI | React 19, TypeScript, Tailwind CSS 4 |
| Content | MDX in `content/`, parsed with `gray-matter` + `next-mdx-remote` |
| Build | `output: "export"` — static HTML in `out/` |
| Fonts | Geist, Space Grotesk, Instrument Serif, Geist Mono via `next/font` |
| Playground | Sandboxed iframe (`allow-scripts` only) |
| AI assistant | Browser-only providers; keys never leave the browser |

Important Next.js 16 differences:

- `params` and `searchParams` are Promises: `const { slug } = await params`.
- Dynamic static routes use `generateStaticParams()`.
- Middleware is now `proxy.ts` (not `middleware.ts`).
- Read `node_modules/next/dist/docs/` before using an unfamiliar API.

## Repository map

```text
./
├── content/docs/*.mdx          # lessons (slug = file name)
├── content/snippets/*.mdx      # copy-paste form docs
├── public/ai/                  # this AI kit
├── src/app/
│   ├── (site)/                 # home, learn, technologies, roadmaps, practice, projects, ai, docs, snippets, library, resources
│   ├── projects/               # standalone demo routes (no site chrome)
│   ├── search-index.json/      # static search index route
│   ├── globals.css             # tokens + base styles
│   └── layout.tsx
├── src/styles/platform.css     # layout, nav, playground, assistant, docs
├── src/components/             # UI primitives, MDX, playground, assistant
├── src/data/                   # curriculum, technologies, roadmaps, briefs, books
└── src/lib/                    # content, learn, sandbox, highlight, ai, progress
```

## Data contracts

`src/data` is the single source of truth. Every referenced slug must exist.

- `curriculum.ts` — domains (`id`, `letter`, `title`, `tagline`, `description`, `href`)
- `technologies/*.ts` — `Technology` entries; optional sections render only when filled
- `roadmaps.ts` — stages reference technology, guide, and project slugs
- `project-briefs.ts` — 17 briefs; `starter` is a runnable single-file solution
- `projects.ts` — 6 interactive demo routes
- `navigation.ts` — top-level nav only
- `docs.ts` / `snippets.ts` — MDX-backed indexes
- `resources.ts`, `learning-path.ts`, `books.ts`

Rules:

- A docs slug is the file name in `content/docs/<slug>.mdx`.
- Lessons attach to a technology via `guidePrefix` or `guides`.
- Run `npx tsx scripts/validate-content.ts` after any data change.
- Do not add empty sections or placeholder lessons.

## Design system in one screen

- **Mood:** calm, editorial, green, high-contrast, generous spacing, minimal chrome.
- **Primary:** `var(--primary)` (green). **Secondary:** `var(--secondary)`.
- **Surfaces:** `--bg`, `--bg-card`, `--bg-subtle`, `--border`, `--text`, `--text-muted`.
- **Radius:** `--radius` 16px, `--radius-sm` 10px.
- **Fonts:** display = Space Grotesk, body = Geist, serif accent = Instrument Serif, code = Geist Mono.
- **Density:** prefer flat lists (`.rows`) over card grids. Cards are for a few choices, not every item.
- **Motion:** short, restrained; respect `prefers-reduced-motion`.
- **Accessibility:** semantic landmarks, one `<h1>`, labelled controls, visible focus, `aria-describedby` for hints/errors.

See `design-system.md` and `design-tokens.json` for the full contract.

## Component rules

- Prefer server components. Add `"use client"` only for state, effects, or browser APIs.
- Reuse `PageHeader`, `SectionHeading`, `LevelPill`, `MarkDone`, `Playground`, `MdxContent`, `SearchPalette`, `HeaderNav`, `ThemeToggle`.
- Do not import server-only modules (`node:fs`, `@/lib/content`, `@/data/docs`) into client components.
- Never add CDN scripts or CSS frameworks. Tailwind is compiled locally.
- Demo pages may use scoped `<style>` blocks, but scope every selector under a demo wrapper.

## Content rules

- Write for a developer who wants to ship, not to be impressed.
- Lead with the answer, then the reason, then an example.
- One page = one job. If a page needs a table of contents, keep sections short and scannable.
- Examples must run. No pseudo-code unless it is explicitly labelled.
- Every example has a purpose. Delete decorative code.
- Use official docs links; do not cite stale blog posts when the vendor docs exist.
- Do not use em dashes as a stylistic tic; keep the voice direct.

See `content.md` for the MDX and data rules.

## Security rules

- Playground: `<iframe sandbox="allow-scripts">` only. Never `allow-same-origin`.
- Never put API keys, secrets, or private tokens in client code or `NEXT_PUBLIC_*`.
- Auth: sessions in `HttpOnly`, `Secure`, `SameSite` cookies; authorize on the server for every read/write; validate redirect targets.
- AI assistant: keys stay in the browser; never log or persist them.
- Treat all user input as untrusted; sanitize/encode at the boundary.

## Definition of done

```bash
npm run build
npm run lint
npx tsx scripts/validate-content.ts
```

Then:

- [ ] The touched route renders in a browser with no console errors.
- [ ] Interactive examples run or are clearly marked "not runnable here".
- [ ] No hard-coded colours, no placeholder text, no broken links.
- [ ] Mobile layout is usable at 320px.
- [ ] Keyboard focus and labels are correct.
- [ ] The change matches the existing structure and naming.

## Where to read more

- `design-system.md` — tokens, typography, surfaces, do/don't
- `components.md` — component inventory and usage
- `content.md` — MDX, data, writing, SEO
- `workflow.md` — how to add content, pages, and verify
- `design-tokens.json` — machine-readable tokens
- `../ai/README.md` — installation guide for AI tools
