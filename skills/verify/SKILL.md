---
name: verify
description: Run the content validator, lint, and the static build, then open every route the change touches and check it in a browser across both themes, 320px, and keyboard. Use before claiming a change is done; it writes nothing and reports one result per gate and per route.
---

# Verify

Use this at the end of any change to `content/docs/`, `src/data/`, `src/components/`, `src/app/`, or the shared styles. It runs the gates that must pass, opens the routes the diff can affect, and prints a result per check.

A diff is not evidence. A slug that points nowhere, a raw `<` in MDX, an import inside a lesson, or a client component importing `node:fs` all read fine and fail the build.

## Steps

### 1. Scope the change

```bash
git status --short
git diff --stat
git diff --name-only
```

List every changed file before running anything. If the diff is empty, say that the build proves nothing about this session and stop. Do not run the gates against no change and call it a pass.

For work that is already committed, scope with a range:

```bash
git diff --name-only HEAD~1
```

### 2. Map files to routes

| Changed file | Routes to open |
|---|---|
| `content/docs/<slug>.mdx` | `/docs/<slug>`, `/docs`, plus the owning `/technologies/<slug>#lessons` or `/roadmaps/<slug>` |
| `content/snippets/<slug>.mdx` | `/snippets/<slug>`, `/snippets` |
| `src/data/technologies/*.ts` | `/technologies/<slug>`, `/learn`, `/technologies`, `/practice` |
| `src/data/roadmaps.ts` | `/roadmaps/<slug>`, `/roadmaps` |
| `src/data/project-briefs.ts` | `/projects/briefs/<slug>`, `/projects` |
| `src/data/projects.ts` | `/projects`, `/projects/<slug>` |
| `src/data/curriculum.ts` | `/learn`, `/practice`, `/technologies` |
| `src/data/docs.ts`, `src/data/snippets.ts` | `/docs` or `/snippets`, and one detail page |
| `src/data/books.ts`, `src/data/resources.ts`, `src/data/learning-path.ts` | `/library`, `/resources`, `/learning` |
| `src/data/skills.ts` | `/skills`, `/for-ai` |
| `src/components/<name>.tsx` | every route that imports it: `grep -rl "<Name>" src/app` |
| `src/app/(site)/<route>/page.tsx` | that route |
| `src/app/search-index.json/route.ts`, `src/lib/learn.ts` | `/search-index.json`, then ⌘K on `/` for one new and one old title |
| `src/app/globals.css`, `src/styles/platform.css` | `/`, `/docs/<one>`, `/technologies/<one>`, `/practice`, `/roadmaps/<one>`, both themes |
| `next.config.ts`, `package.json`, `proxy.ts`, `src/lib/**` | the full list above plus `/` |

Only the touched routes are spot-checked. The build covers the rest. If a shared component changed, the route list is every importer, not the one page you had open.

### 3. Run the validator first

```bash
npx tsx scripts/validate-content.ts
```

It is the fastest gate and catches the most common failure: a data file that points at a slug which does not exist. It exits non-zero and names the missing guide, topic, prerequisite, project, or duplicate slug. On success it prints one line:

```text
OK: 74 technologies, 10 roadmaps, 17 projects, 221 guides
```

### 4. Run lint

```bash
npm run lint
```

Fix the cause. Do not add `eslint-disable` comments, do not add `any`, and do not delete failing content to get a green exit. A lint error in a file this change did not touch is a pre-existing failure: report it, do not hide it.

### 5. Run the static build

```bash
npm run build
```

`output: "export"` means every docs, technology, roadmap, and brief page is prerendered through `generateStaticParams`. A raw `<` in MDX, an import in MDX, a client component importing `@/lib/content` or `node:fs`, and an unawaited `params` all fail here, not in dev.

Stop `npm run dev` before building. Both write `.next`, and running them together produces phantom module errors you will waste time chasing. After a pass, the static output is in `out/`.

### 6. Open the routes

```bash
npm run dev
```

`next start` expects a server build, not a static export. Use the dev server, or serve `out/` with a static file server after a successful build. A production URL is not a substitute for a local check of uncommitted work.

For each route from step 2, record a result for each of these:

- **Loads**: no error overlay, no 404, no console error on a hard reload. Open the console before you click.
- **Content**: the new lesson, section, stage, entry, or demo is present, and the counts match the data. One `<h1>`, no skipped heading levels, no truncated prose.
- **Examples**: the Code and Preview tabs switch, the preview shows, and the console stays clean. A docs or technology example runs in an iframe with `sandbox="allow-scripts"` and nothing else.
- **Links**: every internal link added by the change opens the intended page. A `/docs/<slug>` link does not 404, and a `/technologies/<slug>` link does not fall back to a domain anchor.
- **Theme**: toggle light and dark on the touched page. No invisible text, no border that disappears, no colour that only works in one theme.
- **Small screen**: 320px width. No horizontal scroll, no clipped controls, no text under a fixed footer.
- **Keyboard**: Tab through the header, the code block tabs, and any form. Focus is visible on every stop and the order is logical.
- **Search**: press ⌘K and find a new page by title. If it is missing, restart the dev server so the index rebuilds.
- **Motion**: with `prefers-reduced-motion` on, no content moves or loops.

Do not batch five routes into "looks fine". One row per route.

### 7. Sweep for the usual regressions

```bash
grep -rn "coming soon\|lorem ipsum" content/docs src/data | head
grep -rnE 'sandbox="[^"]*allow-same-origin' src content | head
find . -name "middleware.ts" -not -path "./node_modules/*" -not -path "./.next/*"
```

Those three are precise checks: shipped placeholder copy, an iframe that combines the two sandbox flags, and a middleware file that Next.js 16 replaced with `proxy.ts`. The last command must print nothing.

For a changed component that renders inside the site shell, this must be empty:

```bash
grep -n "#[0-9a-fA-F]\{6\}" <changed file>
```

Use `var(--bg)`, `var(--text)`, `var(--primary)`, `var(--border)`, `var(--radius)`, and the shared classes instead. Standalone demo and snippet components under `src/components/projects/` and `src/components/snippets/` are the exception: they run inside an isolated iframe and may define their own palette.

### 8. Report

Print a gate table, then a route table. Include the exact command and the real output line for each gate, not a paraphrase.

```markdown
| Gate | Command | Result |
|---|---|---|
| Validator | `npx tsx scripts/validate-content.ts` | pass: `OK: 74 technologies, 10 roadmaps, 17 projects, 221 guides` |
| Lint | `npm run lint` | pass |
| Build | `npm run build` | pass, `out/` written |
| Route | `/docs/css-container-queries` | pass, preview runs, console clean |
| Route | `/technologies/css#lessons` | pass, new lesson listed |
| Not checked | `/library` | not touched |
```

End with one line: `Verified`, or `Failed at <gate>` plus the single next action.

## Output

- Nothing is written. No report file, no commit, no push, no stash.
- The chat gets the gate table, the route table, the regression sweep results, and the verdict.

## Rules

- Run the checks. Never infer a pass from reading the diff, from a previous run, or from "it is only content". Static export prerenders the page.
- Report a failure with the failing command and the first relevant output line. Never call a failure minor or unrelated without evidence.
- Fix only what this change broke. A pre-existing failure gets its own line, not a mention inside a passing summary.
- Do not silence a check: no `eslint-disable`, no removed content, no `any`, no deleted route, no skipped gate.
- Counts are the sanity check. Today: 11 domains, 74 technology pages, 221 docs, 10 roadmaps, 17 project briefs, 309 exercises, 257 interview questions. An intended addition moves the counts it touches and nothing else.
- Never add `allow-same-origin` to any iframe. If a preview needs cookies or storage, the example is wrong, not the sandbox.
- Use `npm run dev` for browser checks. `next start` expects a server build, not a static export.
- If no browser is available, say which routes were not checked and stop short of `Verified`. A build is not a render.
- Do not run `git commit`, `git push`, `git checkout`, or `git stash` as part of verification.
- If the change adds content, read the new page once as a reader: it must answer a question, not just fill a route. Report thin or placeholder text as a failure even when the build is green.

## Verify

- All three commands exited 0, and the validator counts match the intended change.
- Every touched route in the step 2 table has its own row with a load, content, example, link, theme, 320px, keyboard, and search result.
- `grep -rn "coming soon\|lorem ipsum" content/docs src/data` returns nothing new.
- `find . -name "middleware.ts" -not -path "./node_modules/*" -not -path "./.next/*"` prints nothing.
- `git status --short` shows only the files the change intended, with no `out/`, `.next/`, or debug artifacts.
- The final line is `Verified` or `Failed at <gate>`. Nothing in between.
