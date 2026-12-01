# FrontEndFusion content contract

> Content is the product. Wrong or thin content is worse than no page.

## 1. MDX lessons

Path: `content/docs/<slug>.mdx`

```mdx
---
title: "Authentication with Clerk"
description: "One clear sentence."
category: "Auth"
order: 507
---

# Authentication with Clerk

## Mental model

...

## Setup

...

## Example

```html
...
```
```

Rules:

- `slug` = file name.
- One leading `#` title; the page header also renders the title.
- Use `##` sections, `###` for detail; do not skip levels.
- `category` must be one of `Learning Path`, `HTML`, `CSS`, `JavaScript`, `Auth`, `Reference`.
- `order` controls listing order. Auth uses 500+; JavaScript 300+; CSS 100+; HTML 10+; Reference 200+.
- No raw `<` outside code fences. Wrap tags in backticks in prose.
- No imports.
- Code fences must be balanced.
- Examples must run or be clearly marked "not runnable here".

## 2. Snippets

Path: `content/snippets/<slug>.mdx`

Frontmatter: `title`, `description`, `tags`, `icon`, `component`, `order`.

Body:

```mdx
## Preview
<Preview>
  <MyWidget />
</Preview>

## Source
<SourceCode file="src/components/snippets/my-widget.tsx" />
```

Register the component in `src/app/(site)/snippets/[slug]/page.tsx`.

## 3. Technology pages

Data: `src/data/technologies/*.ts`

Required: `slug`, `name`, `domain`, `level`, `summary`, `what`, `why`, `concepts`, `docs`.

Strong pages also include:

- `how` — mental model
- `prerequisites` — valid technology slugs
- `roadmap` — 3–6 steps
- `examples` — at least 2, one runnable `html`/`js`
- `advanced`, `bestPractices`, `mistakes`, `performance`, `useCases`
- `interview` — 2–4 Q&A
- `exercises` — 3–5 concrete deliverables
- `related`, `projects`

Rules:

- `domain` must exist in `curriculum.ts`.
- `prerequisites`, `related`, `projects` must resolve.
- Do not add empty arrays or placeholder text.
- Examples must be accurate for the current provider/version.

## 4. Roadmaps

Data: `src/data/roadmaps.ts`

Each stage:

- `title`, `goal`
- `topics` — technology slugs
- `guides` — docs slugs
- `milestone` — one concrete outcome
- `exercises` — 2–5 tasks
- `projects` — project brief slugs

A roadmap is a sequence, not a link dump. Each stage should produce something.

## 5. Project briefs

Data: `src/data/project-briefs.ts`

- `summary`, `requirements`, `designNotes`, `structure`, `steps`, `challenges`, `improvements`
- `starter` — only when the whole solution fits in one runnable HTML file
- `demo` — slug of an interactive demo route

Do not claim a project is runnable when it needs a build tool or backend.

## 6. Writing voice

- Direct, specific, calm.
- Lead with the answer; then the reason; then the example.
- Prefer concrete numbers and named APIs over vague advice.
- Do not use hype words: "revolutionary", "game-changing", "seamless", "unleash".
- Do not use em dashes as a tic; use commas or full stops.
- Do not write "In today's fast-paced world" or "It's important to note".
- Do not pad. A 300-word page that answers the question beats 1,200 words of filler.
- Every claim that could be wrong should link to official docs.

## 7. SEO and metadata

- `description` is unique and 120–160 characters.
- One `<h1>` per page; the title matches the content.
- Use internal links to related lessons, technologies, and roadmaps.
- Add `alternates: { canonical: ... }` in page metadata.
- Add `Article`/`TechArticle` JSON-LD where the page is a guide.
- Do not keyword-stuff. Write for a developer.

## 8. Accessibility content rules

- Label every form control.
- Use `aria-describedby` for hints and errors.
- Do not use placeholder text as the only label.
- Provide alt text; decorative images get `alt=""`.
- Keep table captions and `scope` attributes.
- Explain keyboard interactions.

## 9. Validation

```bash
npx tsx scripts/validate-content.ts
npm run build
npm run lint
```

The validator checks that every slug referenced by technologies, roadmaps, and projects exists. Run it after any data change.

## 10. Anti-slop checklist

- [ ] Every section has a job.
- [ ] Every example is real and runnable, or labelled.
- [ ] No placeholder names, fake companies, or invented statistics.
- [ ] No duplicated paragraphs to fill space.
- [ ] No generic AI phrasing.
- [ ] Links point to official sources.
- [ ] The page can be skimmed in 30 seconds and still make sense.
