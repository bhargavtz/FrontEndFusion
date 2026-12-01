---
name: author
description: Add or edit one FrontEndFusion content type, an MDX lesson in content/docs, a technology entry in src/data/technologies, or a roadmap in src/data/roadmaps.ts. Use when the curriculum is missing a page or an existing one is thin; write only the content or data file that needs it.
---

# Author

Use this skill when the curriculum is missing a lesson, technology, or roadmap, or an existing page is wrong, thin, or off-style. It carries the visual and writing contract from `public/ai/`, proves the gap before writing, and adds one content type per run. If the job is only to check work that already exists, run `verify`.

## Contract

Read `public/ai/frontendfusion.md`, `design-system.md`, `content.md`, `components.md`, and `workflow.md` before writing. `src/app/globals.css` holds the live tokens; `src/styles/platform.css` holds `.wrap`, `.page`, `.rows`, `.tsec`, `.pg*`, and `.ai*`. If a source disagrees with this file, the source wins. Report the drift; do not guess.

**Frame.** A curriculum, not a landing page. One page, one job. The scale is 11 domains, 74 technology pages, 221 lessons, 10 roadmaps, 17 project briefs, 309 exercises, and 257 interview questions. Pages are read on their own, out of order. The mood is a well-made manual: calm, green, high contrast, generous spacing, minimal chrome. A short accurate page beats a long vague one.

**Tokens and type.** Use `--bg`, `--bg-card`, `--bg-subtle`, `--border`, `--text`, `--text-muted`, `--primary`, `--secondary`, `--accent`, `--code-bg`, `--radius`, `--radius-sm`, `--shadow`, and `--shadow-lg`. Never hard-code a hex colour, shadow, font stack, or radius; the values live in `src/app/globals.css`.

Display is `--font-display` (Space Grotesk), body `--font-sans` (Geist), accent `--font-serif` (Instrument Serif), code `--font-mono` (Geist Mono). Headings use `letter-spacing: -0.025em`, `line-height: 1.12`, `text-wrap: balance`; body uses `text-wrap: pretty`. The shell is `.wrap` plus `.page`, with section gaps of 2.5rem to 4rem and a prose measure of 65 to 75 characters. Check 320px, 640px, 900px, and 1200px. Motion is 150 to 300ms, `ease-out`, `transform` and `opacity` only, and it respects `prefers-reduced-motion`.

**Surfaces.** More than about 8 items use `.rows` and `.row`, the default for lessons, technologies, roadmaps, and search results. Three to six choices or one callout use `.hub-card`. Filters use `.chips` and `.chip`. One main action uses `.btn` and `.btn--primary`; secondary navigation uses `.btn--ghost`. Technology sections use `.tsec`, the playground `.pg*`, the assistant `.ai*`, MDX prose `.doc-body`. Do not card every item, and do not add a hero above an existing `PageHeader`.

**Voice.** Lead with the answer, then the reason, then the example. One idea per paragraph, one to three sentences, active voice. Prefer concrete nouns, real numbers, and named APIs over adjectives. Use "you" for the learner and "the app" for the system. Define a term the first time; link official docs when a fact could be checked. No em dashes as a tic. No hype: revolutionary, game-changing, seamless, unleash, supercharge, cutting-edge, robust, powerful, "in today's fast-paced world", "it's important to note", "delve", "landscape", "journey". No "simply", "just", or "obviously" in teaching. Do not pad: 300 useful words beat 1,200 words of filler. British spelling: colour, centre, organise.

**Code.** Every example has one purpose; delete decorative code. An example runs, or it is labelled "read-only, needs a server". Never imply that server code, auth, or a database runs in the playground. The iframe is `sandbox="allow-scripts"` only, with an opaque origin, so no cookies, `localStorage`, IndexedDB, or same-origin requests. No secrets or real tokens; use `process.env.NAME` and an obvious placeholder. Check version-sensitive APIs against vendor docs. Next.js 16 uses `proxy.ts`, not `middleware.ts`, and `params` / `searchParams` are Promises. No pseudo-code unless it is labelled.

**Access.** One `<h1>` and one `<main>`, with `header`, `nav`, `main`, and `footer` landmarks. Visible labels, `aria-describedby` for hints and errors, no placeholder-only labels. `:focus-visible` with a visible outline. WCAG AA contrast in both themes; body text at least 16px, essential labels at least 12px. Tables have a caption and `scope`; images have meaningful `alt`; decorative icons are `aria-hidden="true"`. Explain keyboard paths and respect reduced motion.

**Draft check.** Read once for meaning without editing. Mark violations by line as FACT, VOICE, TOKEN, LAYOUT, CODE, A11Y, or SLOP. Rewrite only the marked lines. Read it aloud; split any sentence that needs a second breath.

| Check | Pass condition |
|---|---|
| Job | One page, one job, one `<h1>` |
| Answer first | The first sentence answers the question |
| Specific | Named APIs, real numbers, no filler adjectives |
| Tokens | No raw colour, shadow, radius, or font stack |
| Layout | `.rows` for long lists, cards only for a few choices |
| Code | Runs, or is labelled read-only |
| Access | Labels, focus, contrast, keyboard, reduced motion |
| Verified | Build, lint, validator, and a browser spot check |

## Steps

### 1. Pick the mode and prove the gap

Only one content type per run: `lesson`, `technology`, or `roadmap`. Search before writing:

```bash
grep -rli "<topic keyword>" content/docs | head -20
grep -rn "<topic keyword>" src/data/technologies src/data/roadmaps.ts | head -20
```

If an existing page covers the topic, extend that file with a section. Two pages on one topic split search, split progress, and drift apart. Most gaps are sections, not pages. Say which existing file you are extending before you edit it.

### 2. Lesson mode

Write `content/docs/<slug>.mdx`. The curriculum has 221 lessons; one new page makes 222.

**Slug.** kebab-case, lowercase, no version numbers unless the lesson is genuinely version-specific. The file name is the slug: `content/docs/css-container-queries.mdx` serves `/docs/css-container-queries`. Prefix attachment needs the prefix: `css-`, `js-`, `html-`. Confirm it is free: `test -f content/docs/<slug>.mdx || echo free`.

**Category and order.** `category` must be exactly one of six strings, and `order` must be an unquoted number inside the band.

| `category` | Lessons today | `order` range | `chapter` |
|---|---|---|---|
| `Learning Path` | 5 | 1–9 | omit |
| `HTML` | 41 | 11–99 | optional |
| `CSS` | 56 | 101–199 | optional |
| `Reference` | 4 | 200–299 | omit |
| `JavaScript` | 101 | 300–499 | optional |
| `Auth` | 14 | 501–599 | omit |

Read the real maximum instead of trusting the table:

```bash
grep -rl 'category: "CSS"' content/docs | xargs grep -h '^order:' | sed 's/order: //' | sort -n | tail -1
```

`chapter` is optional. It numbers a track and restarts per category. 198 of 221 lessons use it; all 14 Auth lessons and all Reference lessons omit it. Omit it unless the new lesson continues that numbered sequence.

**Frontmatter.** `title` matches the single `#` heading. `description` is 120–160 characters, unique, and states the outcome. `order: 157` is a number; `order: "157"` is parsed as a string, the loader falls back to `0`, and the lesson jumps to the top of `/docs`.

```mdx
---
title: "Container Queries"
description: "Size a component by its container instead of the viewport, using @container, container-type, and container queries that adapt to any layout."
category: "CSS"
order: 157
---
```

**Body.** One `#` with the same title, then `##` sections. Do not skip levels or open a `####`. A shape that works:

1. Mental model or the answer, in the first two sentences.
2. Setup or syntax, with the smallest correct example.
3. A runnable example that proves the claim.
4. Traps with the symptom and the fix, then when to use it and when not to.

Delete any section that exists to fill space. Link the related lesson instead of re-teaching it.

**Fences.** Choose the language deliberately.

| Fence | Renders |
|---|---|
| `html` | Code tab and a Preview tab in an iframe with `sandbox="allow-scripts"` |
| `css` | Code and Preview; the preview applies the stylesheet to a built-in sample |
| `js` | Code and Preview; the sandbox provides `<div id="app">` |
| `ts`, `tsx`, `bash`, `json` | Code only |

- Use `html` for a self-contained demo. It must work from one file: no CDN, no external fonts, no network calls. A `css` example needs `markup` in data when the markup is the point.
- No imports in MDX. No raw `<` outside a fence: wrap tags in backticks in prose, or the MDX parser treats them as JSX and the build fails.
- Balance every fence, including indented ones inside list items. An odd count means one block is unclosed and the rest of the page renders as code.

**Attach it.** A lesson that nothing links to is only reachable from `/docs`. Pick one owner.

- Prefix match (`css-`, `js-`, `html-`): the technology's `guidePrefix` already collects it, so no edit. Anything else: add the slug to the technology's `guides` array. `src/lib/learn.ts` renders explicit `guides` first, in array order, then prefix matches sorted by `order`.
- Roadmap only: add it to a stage's `guides` in `src/data/roadmaps.ts`. This is correct for cross-cutting lessons such as `auth-clerk`.

Do not attach the same lesson to two technologies. If two own it, attach to the narrower one and link across. Add at least one internal link to a related lesson, technology, or roadmap, and one official docs link for any claim about a provider, version, or limit.

### 3. Technology mode

Write one entry in `src/data/technologies/<file>.ts`. The index has 74 pages; one new page makes 75.

**Domain and file.** `domain` is a `DomainId` from `src/data/curriculum.ts`. The 11 domains are fixed. Adding a domain is a product decision, not a content task. No technology uses the `projects` domain; do not start now.

| `domain` | File |
|---|---|
| `web-fundamentals` | `fundamentals.ts` or `deep-dives.ts` |
| `javascript` | `javascript.ts` |
| `typescript` | `typescript.ts` |
| `css-ecosystem` | `css-ecosystem.ts` or `deep-dives.ts` |
| `frameworks` | `frameworks.ts` |
| `ui-libraries` | `ui-libraries.ts` |
| `tooling` | `tooling.ts` |
| `architecture` | `architecture.ts` |
| `auth` | `auth-core.ts`, `auth-managed.ts`, or `auth-open-source.ts` |
| `ai-development` | `ai-development.ts` |

Append to the file that already holds the domain's entries. `deep-dives.ts` holds focused pages whose `domain` still groups them elsewhere, such as `flexbox` under `web-fundamentals`, so put a deep dive there when the topic is narrower than the domain's main page.

**Identity.** `slug` is kebab-case, matches the product name, has no version, and becomes `/technologies/<slug>`. `name` is what a developer would search for. `level` is exactly `Beginner`, `Intermediate`, or `Advanced`; it describes the learner, not the tool's power. Check uniqueness: `grep -rn 'slug: "<slug>"' src/data/technologies`.

**Required block.** These nine fields are required by `Technology` in `src/data/technologies/types.ts`:

```ts
{
  slug: "bun", // kebab-case, unique, becomes /technologies/bun
  name: "Bun",
  domain: "tooling", // must exist in curriculum.ts
  level: "Intermediate", // Beginner | Intermediate | Advanced
  summary: "...", // one sentence, the outcome, under about 160 characters
  what: "...", // 2-4 sentences that define it
  why: "...", // the problem it solves and the trade it makes
  concepts: ["..."], // 4-8 nouns a learner must be able to explain
  docs: [{ label: "...", href: "https://..." }], // 2-4 official links
}
```

`what` defines it and `why` explains the trade. Do not swap them and do not repeat the summary. `docs` holds official links only: vendor docs, specifications, or the canonical repository. No SEO blog posts, no Medium.

**Sections that make it teachable.** Optional fields render only when they contain real content, so an empty array is worse than an absent key.

- `how`: the mechanism in one paragraph. This field separates a page from a stub.
- `prerequisites`: existing technology slugs, never itself, never a cycle. Same level or lower.
- `roadmap`: 3 to 6 ordered steps from zero to useful.
- `examples`: at least two. One must run as `html` or `js` with no network call. A `css` example needs `markup`.
- `advanced`, `bestPractices`, `mistakes`, `performance`, `useCases`: three to six specific lines each. `mistakes` names the symptom, not just "avoid X".
- `interview`: 2 to 4 question and answer pairs, answer first, no trivia. `exercises`: 3 to 5 deliverables with a pass condition. These join the 257 questions and 309 exercises on `/practice`.
- `related`: 2 to 5 existing technology slugs. `projects`: 0 to 2 brief slugs, only where the brief's `learns` includes this technology.
- `guides`: existing `content/docs` slugs. `guidePrefix` only when this technology owns every lesson with that prefix. Three technologies own `html-`, `css-`, and `js-`; never claim a prefix a second time.
- `featured`: omit unless the page belongs on the homepage.

**Wire it.** Appending to an existing file needs no registration. A new file starts with `import type { Technology } from "./types";`, exports a named `Technology[]` array, and needs an import plus a spread in `src/data/technologies/index.ts`. Array position drives listing order on `/technologies` and `/learn`, so place it with its domain neighbours. Never edit `types.ts` to make an entry fit. If the entry cannot fill `how`, `examples`, and `mistakes`, stop and report the gap instead of shipping a thin page.

### 4. Roadmap mode

Write one object in `src/data/roadmaps.ts`. There are 10 roadmaps; one new roadmap makes 11.

**Read the competition.** Read `Roadmap` and `RoadmapStage` at the top of the file, then the 10 existing slugs: `html`, `css`, `javascript`, `typescript`, `react`, `nextjs`, `frontend`, `advanced-frontend`, `auth`, and `ai-frontend`. Compare stage titles and milestones, not just slugs. If the new route repeats 80% of `frontend`, extend that roadmap instead.

**Metadata.** `slug` is kebab-case and becomes `/roadmaps/<slug>`; never rename an existing one. `title` is a role or outcome, matching the existing pattern (`CSS Developer`, `Auth & Identity Engineer`), not a product name. `audience` is one concrete line (`Developers comfortable with JavaScript`), not `everyone`. `summary` is one sentence under about 160 characters. `duration` is a real range, `Ongoing` at most. `prerequisites` is human prose, not an array of technology slugs; slugs belong in `topics`. Do not promise a job, salary, or a fixed completion date.

**Stages.** Aim for 4 to 7. Existing roadmaps run from 2 (`html`) to 8 (`typescript`). Order by dependency, not by your favourite topic. Stage 1 starts where the stated prerequisites end. Every stage has seven fields:

| Field | Rule |
|---|---|
| `title` | Short noun phrase, no numbering |
| `goal` | Verb-first mechanism the learner can perform after the stage |
| `topics` | 1-5 existing technology slugs |
| `guides` | 0-6 existing lesson slugs; omit the key when there are none |
| `milestone` | One artifact you can open, run, or measure |
| `exercises` | 2-5 tasks, each with a visible pass condition |
| `projects` | 0-2 brief slugs; optional |

Strong goal: "Make impossible states unrepresentable and prove every branch is handled." A goal names a mechanism; a milestone is an artifact you can open, run, or measure. "Learn TypeScript" and "Understand accessibility" fail both tests.

**Budget the load.** The 10 roadmaps contain 84 stage exercises, on top of 309 exercises on technology pages. Do not add a fifth exercise that repeats the third.

- 2 to 4 exercises per stage is the working range; five is a ceiling. Total reading is 6 to 30 guides across the roadmap. More than that is a second curriculum.
- Pick briefs whose `level` matches the stage and whose `learns` array includes a technology in `topics`.

**Append.** Add the object to the `roadmaps` array. Array order drives the order within each section on `/roadmaps`. The page hard-codes `frontend`, `ai-frontend`, and `advanced-frontend` as Career paths and puts everything else under Focused skills, so a new roadmap appears there without editing the page. Do not reorder, rename, or restyle existing entries, and match the surrounding formatting. Do not add lessons or technologies while authoring a roadmap. If a slug is missing, stop and name the missing lesson or technology; the other modes add it.

## Output

- `lesson`: `content/docs/<slug>.mdx`, plus one attachment edit in a technology's `guides` or a roadmap stage's `guides`. Prefix-matched lessons need no attachment edit.
- `technology` or `roadmap`: the entry in `src/data/technologies/<file>.ts`, plus `src/data/technologies/index.ts` only when the file is new; or one object in `src/data/roadmaps.ts`.
- Chat: at most five lines. Name the file, the category and order or the domain and level, the attachment or stage count, the pass condition of the runnable example, and every section deliberately left out with the reason.
- No other files. Do not touch unrelated content, application code, or `types.ts`.

## Rules

- Never invent a fact. Provider APIs, versions, limits, prices, and flags get an official docs link or get cut.
- No placeholders: no "coming soon", lorem ipsum, empty sections, fake companies, invented statistics, or decorative code.
- One page, one job. If a lesson needs a table of contents to stay coherent, it is two lessons. Do not duplicate an existing page under a new name; search first, extend second.
- Use design tokens and existing classes, and do not hard-code data that already lives in `src/data`. Do not add a second design system, a CSS-in-JS runtime, a component library, a CDN stylesheet, or an external dependency.
- The playground and every example iframe use `sandbox="allow-scripts"` only. Never add `allow-same-origin`, `fetch`, or a CDN.
- Auth examples keep secrets out of client code. Only publishable keys belong in `NEXT_PUBLIC_*`; authorization happens on the server. Validate redirect targets.
- Keep the writing direct and specific. No hype words, no em dashes as a tic, no "simply", "just", or "obviously". Do not edit `src/data/technologies/types.ts` to make an entry fit, and match the file's formatting: two-space indentation, double quotes, trailing commas, one object per technology.
- If a change is genuinely global, edit tokens in `src/app/globals.css` and classes in `src/styles/platform.css`, then update `public/ai/design-system.md` and `public/ai/design-tokens.json`. Do not add a second system for one page.
- Run `verify` after a change that spans a lesson plus a data file, or when the build, lint, and browser checks matter more than the draft.

## Verify

```bash
test -f content/docs/<slug>.mdx
head -8 content/docs/<slug>.mdx
grep -c '```' content/docs/<slug>.mdx
grep -rn 'slug: "<slug>"' src/data/technologies src/data/roadmaps.ts
npx tsx scripts/validate-content.ts
npm run lint
npm run build
```

- The fence count is even, `order` is a bare number inside its band, and the frontmatter title equals the `#` heading.
- The validator confirms every `guides`, `related`, `prerequisites`, `projects`, and `topics` slug resolves, and catches a duplicate technology, brief, or roadmap slug. Counts move by one, not by five: 221 to 222 guides, 74 to 75 technologies, 10 to 11 roadmaps.
- `/docs/<slug>` renders with no console errors, the Preview tab runs the example, and `/technologies/<slug>` and `/roadmaps/<slug>` show every filled section and link. The `/learn#<domain>` listing is correct.
- `/practice` shows the new exercises and interview questions if you added them.
- 320px width is usable, keyboard focus is visible, and `grep -nE "#[0-9a-fA-F]{3,8}" <changed files>` returns no styling hex. `git diff --stat` touches only the files named in Output.
