# FrontEndFusion workflow

> How to add a page, a lesson, a technology, a roadmap, or a project without breaking the curriculum.

## 0. Before you start

```bash
npm run dev
npm run lint
npx tsx scripts/validate-content.ts
```

Read `frontendfusion.md` and `design-system.md` first. If you are changing a provider API or version, check the official docs before writing code.

## 1. Add a lesson

1. Create `content/docs/<slug>.mdx`.
2. Frontmatter: `title`, `description`, `category`, `order`.
3. Start with `# Title`, then `##` sections.
4. Add code examples. Use `html` for runnable demos, `ts`/`tsx`/`bash` for server code.
5. Attach to a technology via `guidePrefix` or `guides` in `src/data/technologies/*.ts`.
6. Run the validator.

```bash
npx tsx scripts/validate-content.ts
```

## 2. Add a technology

1. Add an entry to the right file in `src/data/technologies/`.
2. Include all required fields and at least one example.
3. Link `prerequisites`, `related`, `projects`.
4. Add it to the domain in `curriculum.ts` (domain must exist).
5. Run the validator, then open `/technologies/<slug>`.

Do not add an empty page. If you cannot write the `how`, `examples`, and `mistakes` sections, do not add the technology.

## 3. Add a roadmap

1. Add to `src/data/roadmaps.ts`.
2. Each stage: `title`, `goal`, `topics`, `guides`, `milestone`, `exercises`, optional `projects`.
3. All slugs must exist.
4. Open `/roadmaps/<slug>` and check the Read/Practise/Build sections.

## 4. Add a project brief

1. Add to `src/data/project-briefs.ts`.
2. Provide `summary`, `requirements`, `designNotes`, `structure`, `steps`, `challenges`, `improvements`.
3. Add `starter` only if the whole solution is one runnable HTML file.
4. Add a `demo` link only if a demo exists.
5. Open `/projects/briefs/<slug>`.

## 5. Add an interactive demo

1. Add the project to `src/data/projects.ts`.
2. Create `src/app/projects/<slug>/page.tsx`.
3. Put client code in `src/components/projects/`.
4. Provide a way back to `/`.
5. Keep the demo scoped: never style `body`, `nav`, or `table` globally.
6. Test at 320px and with keyboard only.

## 6. Add a snippet

1. Add `content/snippets/<slug>.mdx`.
2. Add the component in `src/components/snippets/`.
3. Register it in `src/app/(site)/snippets/[slug]/page.tsx`.
4. Use `<Preview>` and `<SourceCode file="...">`.
5. Test the preview and the source pane.

## 7. Change the design system

Only if the change is genuinely global:

1. Edit tokens in `src/app/globals.css`.
2. Edit shared classes in `src/styles/platform.css`.
3. Update `design-tokens.json` and `design-system.md` in this kit.
4. Check both themes and 320px.
5. Do not add a second design system.

## 8. Verification

```bash
npm run build
npm run lint
npx tsx scripts/validate-content.ts
```

Browser checks:

- `/` — home loads, ⌘K opens, theme toggles.
- `/docs` — new guide appears.
- `/docs/<slug>` — headings, code blocks, preview tabs.
- `/learn` — domain and technology appear.
- `/technologies/<slug>` — all sections render; examples run.
- `/roadmaps/<slug>` — stages, guides, exercises.
- `/practice` — exercises and interview questions appear.
- `/library` — pagination and filters still work.
- `/projects` and a demo — no console errors.

## 9. Common failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Build fails on a missing import | Client component imports a server module | Pass data as props from a server component |
| 404 on a lesson | Slug/file mismatch | File name must equal the slug |
| Roadmap "Read" missing | Guide slug does not exist | Add the MDX file or remove the slug |
| Example does not run | External package or network call | Make it self-contained or mark it read-only |
| Theme looks broken | Hard-coded colour | Replace with a token |
| Hydration mismatch | Browser-only value rendered on the server | Guard with `useEffect` or a client boundary |
| Search misses a page | Index not rebuilt | Restart dev / rebuild |

## 10. Definition of done

- [ ] The page has a single job and real content.
- [ ] Every example is accurate and runnable, or labelled.
- [ ] No hard-coded colours, no placeholder text.
- [ ] Build, lint, and validator pass.
- [ ] Browser spot-check passes with no console errors.
- [ ] The change is consistent with existing patterns.
