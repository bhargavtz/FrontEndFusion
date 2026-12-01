---
name: learn
description: Teach, quiz, or run a focused FrontEndFusion path for HTML, CSS, JavaScript, or Auth. Modes are teach, quiz, and path html|css|js|auth. Writes FRONTENDFUSION-LEARNING.md, UNDERSTANDING.md, or FRONTENDFUSION-PATH.md.
---

# Learn

Use this skill to deliver the curriculum, measure it, or run one focused path. It does not plan from scratch (that is `start`) and does not edit curriculum (that is `author`).

| Mode | Use when | Writes |
|---|---|---|
| `teach` | "start", "continue", "next lesson", a plan exists | `FRONTENDFUSION-LEARNING.md` |
| `quiz` | "test me", "what do I actually know", "find my gaps" | `UNDERSTANDING.md` |
| `path html\|css\|js\|auth` | "teach me HTML", "continue CSS", "learn auth", a focused track | `FRONTENDFUSION-PATH.md` |

Pick the mode from the request and say it in one line. If two fit, `quiz` first, then the mode it points to.

## Steps

### 1. Load the ground truth

Check for `src/data/curriculum.ts`, `src/data/technologies/index.ts`, `src/data/roadmaps.ts`, `src/data/project-briefs.ts`, and `content/docs/`. If a file is missing, stop and ask for the repository root.

Read only what the mode needs: 11 domains from `curriculum.ts`, 74 technology pages from `src/data/technologies/*.ts`, 221 lessons in `content/docs/`, 10 roadmaps from `src/data/roadmaps.ts`, 17 briefs from `src/data/project-briefs.ts`, and the `guides` then `guidePrefix` rule in `src/lib/learn.ts`. Never invent a slug, exercise, or interview question.

### 2. Mode `teach`

Read `FRONTENDFUSION-LEARNING.md` at the repository root. Pull the goal, placement, roadmap, current technology, current lesson, current section, progress, notes, and next action.

If the file is missing, ask three questions only (goal, hours per week, last topic), then write a minimal file. Fill unknown fields with `pending`. Do not rebuild the full plan here.

Resolve the lesson:

1. Use `Current lesson` when `content/docs/<slug>.mdx` exists.
2. Otherwise read the current technology entry and apply the `guides` then `guidePrefix` rule.
3. Pick the first lesson not checked under `## Progress`.
4. If the technology is complete, move to the next roadmap stage and its first technology. Check `prerequisites` before skipping ahead.
5. If the roadmap is complete, say so and offer one brief or the next roadmap.

Map the lesson before teaching. Skip frontmatter. Treat each `##` outside a fenced code block as a section. Ignore `##` inside fences and comments. Keep the `#` title as context. Note the fences and any "not runnable here" label. If there is no `##`, treat the body as one section and say the page is thin.

Teach one section. Open with position: `Lesson 4/9 - Section 2/5: The cascade`. Then one sentence on why it matters, two to four short paragraphs or five bullets, one concrete example from the lesson, and one link back to the previous section. Cap the turn at 200 words plus 15 lines of code. Do not paste the lesson and do not teach two sections because the first was short.

Ask exactly one question and wait. Rotate: recall ("in your own words, what does the cascade decide"), predict ("which colour wins here"), find the bug (5 to 10 lines with one real mistake), build ("change this so it works at 320px"). Never answer your own question. A side question gets five lines, then return.

Grade honestly:

- Correct: confirm in one line and name the reason. No inflated praise.
- Partial: name the missing piece, ask a narrower question, wait.
- Wrong: give the smallest correction, show the corrected line, ask the learner to restate the rule.
- Not sure: one hint, re-ask once. If still unsure, explain, mark `revisit`, move on.

Do not mark a section done because you explained it. Mark it done after a correct answer or an explicit skip.

Update the file with `edit` after every answered section. Never rewrite it from scratch: the learner's notes live there. Set `Current section` to the next heading or `complete`, tick the section checkbox, add one `## Session log` row with date, lesson, section, and `got it` / `partial` / `revisit`, record a misconception in the learner's words, and set `Next action`.

The file keeps this shape:

```markdown
# FrontEndFusion learning plan
Updated / Goal / Time budget / Placement / Roadmap / Current technology / Current lesson / Current section / Next action, one per line.

## Progress
- [ ] <lesson slug> - <title>
  - [ ] <## section>

## Session log
| Date | Lesson | Section | Result | Note |
|---|---|---|---|---|

## Notes and misconceptions
```
Keep the file under 250 lines. Summarise old log rows instead of deleting notes.
Close the lesson after the last section: give a five-line recap of the mental model, ask three review questions one at a time, set one exercise from the technology `exercises` or `/practice` (309 exercises, 257 interview questions), mark the lesson done only when the review and exercise are done or the learner defers, then set the next lesson and reset `Current section`.

Handle detours: a question about the current section gets answered, then return. A request for another lesson is confirmed and recorded. A request to edit the curriculum is refused; note the gap instead. A request to dump the whole lesson is declined with the section map offered instead.

### 3. Mode `quiz`

Pick one domain from the 11 ids: `web-fundamentals`, `javascript`, `typescript`, `css-ecosystem`, `frameworks`, `ui-libraries`, `tooling`, `architecture`, `auth`, `ai-development`, `projects`. If the request spans two, run one now and say so.

Build the pool from the domain's technology files: `concepts`, `mistakes`, `interview`, `exercises`, plus the lessons resolved by `guides` and `guidePrefix`. Never quiz a topic with neither a technology entry nor a lesson.
Ask one question: "beginner, working, or interview-ready?" Fix the mix:

- Beginner: 6 recall, 3 applied, 1 accessibility or semantics.
- Working: 4 recall, 4 applied, 2 debugging.
- Interview: 3 trade-offs, 4 applied, 3 edge cases or failure modes.

Ask 10 questions, one per message, and wait. Never show the answer key. Keep each under 60 words. Applied questions show a snippet under 12 lines and ask what renders, what breaks, or which rule wins. No release years, market share, or team trivia.
Grade against the lesson text, not memory:

- Correct: names the mechanism and the consequence.
- Partial: right direction, missing mechanism or consequence. Half credit.
- Wrong: contradicts the lesson or names another mechanism.
- Skip: "I would look it up" is a gap, not a pass.

If the lesson and your memory disagree, the lesson wins and you say so in one line.

Map every miss to a lesson slug. Grep `content/docs/` or check `guides` and `guidePrefix`. If nothing covers it, say so and link the official doc from the technology `docs`. Do not invent a lesson.
Score `(correct + 0.5 × partial) / 10`. Report per topic. Order the review list by prerequisite order in `src/data/roadmaps.ts`, wrong before partial inside a stage.
Run one transfer question from another technology in the same domain that reuses the idea. Score it separately.

Print the result:

```markdown
## Result
<score>/10 - solid / shaky / gaps

## Gaps, in review order
1. `/docs/<slug>` - <the misconception, one sentence>

## Next session
Read `/docs/<slug>` first. Then do: <one exercise that proves it>.
```
Prepend one section per run to `UNDERSTANDING.md`, newest first. Never rewrite or delete earlier sections:

```markdown
## 2026-12-01 - CSS - working - 6.5/10
Gaps: `/docs/css-cascade-and-specificity`, `/docs/css-stacking-context`
Next: `/docs/css-cascade-and-specificity`
```

### 4. Mode `path html|css|js|auth`

Read `FRONTENDFUSION-PATH.md` if it exists and resume from `Current`. If not, ask what they have built, what broke last, their session length, and for auth, their stack and provider, then create the file before teaching:

```markdown
# FrontEndFusion path
Path, Started, and Current (`<slug>`), one per line.

## Stages
- [ ] Stage 1 - <name>

## Lesson log
| Date | Lesson | Check | Note |
|---|---|---|---|
```

Valid statuses are `done`, `review`, `in-progress`, `skipped`. Dates are ISO. For auth, add `## Decisions` and `## Provider facts checked` with a source and date. Never silently switch providers.
Teach one lesson per turn. Read `content/docs/<slug>.mdx` first. Give the mental model in three sentences, exactly one self-contained runnable example with no CDN or network call, one trap from the lesson, and one exercise with a pass condition the learner can check alone. Stop and wait for their output. Never dump a stage. If a listed slug is missing, stop and report it.

Correct directly. Show the diff, state the rule once, and ask the learner to apply it in the next exercise. Do not rewrite the whole file. `!important` is not a fix.

Gate each stage on its build. A stage passes only when its lessons are logged and the build meets the stated check. Never mark a lesson complete without seeing the learner's output. Watching you type is not practice. When all stages are done, offer `practice`.
#### Path `html`
41 lessons in `content/docs/html-*.mdx`. `html-basics.mdx` is the hub, not a lesson.

1. Document and text (6): `html-getting-started`, `html-doctypes`, `html-headings`, `html-paragraphs`, `html-text-formatting`, `html-character-entities`. Build a recipe page with one `h1`, a correct outline, meaningful emphasis, one entity.
2. Links, lists, tables (4): `html-anchors-and-hyperlinks`, `html-lists`, `html-tables`, `html-comments`. Build an in-page table of contents and a three-column table with `caption` and `scope`.
3. Attributes and resources (7): `html-classes-and-ids`, `html-data-attributes`, `html-linking-resources`, `html-javascript-in-html`, `html-html-with-css`, `html-void-elements`, `html-global-attributes`. Build one external stylesheet, one deferred script, `data-*` state, and unique `id`s.
4. Images, media, embeds (8): `html-images`, `html-image-maps`, `html-media-elements`, `html-progress-element`, `html-embed`, `html-iframes`, `html-svg`, `html-canvas`. Build `srcset` and `sizes`, a `picture` fallback, a captioned video, an inline SVG, and a canvas drawing.
5. Forms and controls (5): `html-input-controls`, `html-forms`, `html-label-element`, `html-output-element`, `html-selection-menu-controls`. Build a contact form with five input types, `fieldset` and `legend`, a visible label on every control, validation, and an `output`.
6. Page structure and metadata (5): `html-div-element`, `html-sectioning-elements`, `html-navigation-bars`, `html-meta-information`, `html-content-languages`. Build a page with `header`, `nav`, `main`, one `article`, `footer`, a skip link, and description, viewport, and language metadata.
7. Semantics, accessibility, legacy (6): `html-computer-code`, `html-quotes`, `html-tabindex`, `html-html5-cache`, `html-event-attributes`, `html-aria`. Refactor the stage 6 page, add ARIA only where native semantics fall short, remove every positive `tabindex`.

Stages 5, 6, and 7 cannot be skipped. A learner who already ships pages may test out of stages 1 to 3 with the stage build. `html-html5-cache` is history: explain what it was and what replaced it. No Web Components or framework templating in this path. Fail a skipped heading level or an unlabeled input even when it renders.
#### Path `css`
56 lessons in `content/docs/css-*.mdx`. `css-fundamentals.mdx` is the hub and `css-cheatsheet.mdx` is reference.

1. Cascade and rules (6): `css-getting-started`, `css-structure-and-formatting`, `css-comments`, `css-selectors`, `css-cascade-and-specificity`, `css-inheritance`. Build a stylesheet with three specificity conflicts, predict each winner, then prove it in DevTools.
2. Box model and spacing (7): `css-box-model`, `css-margins`, `css-padding`, `css-border`, `css-outlines`, `css-overflow`, `css-length-units`. Build a card that survives a 1px border change, a long URL, and nested scroll.
3. Type, colour, generated content (7): `css-colors`, `css-opacity`, `css-typography`, `css-list-styles`, `css-counters`, `css-tables`, `css-pseudo-elements`. Build a typographic scale, a 65 to 75 character measure, counters, a captioned table, and one useful `::before`.
4. Normal flow and format contexts (6): `css-floats`, `css-inline-block-layout`, `css-centering`, `css-vertical-centering`, `css-block-formatting-contexts`, `css-stacking-context`. Centre a box four ways, then fix a `z-index: 9999` that still loses.
5. Flexbox, Grid, positioning (4): `css-flexbox`, `css-grid`, `css-layout-control`, `css-positioning`. Build a Flexbox header, a Grid card layout with `auto-fit` and `minmax`, a sticky sidebar, and a badge that does not cover text.
6. Responsive and adaptive (6): `css-media-queries`, `css-feature-queries`, `css-object-fit-and-placement`, `css-columns`, `css-multiple-columns`, `css-fragmentation`. Build mobile-first breakpoints, one container query, and media that keeps its aspect ratio.
7. Motion and effects (8): `css-transitions`, `css-animations`, `css-2d-transforms`, `css-3d-transforms`, `css-filter-property`, `css-box-shadow`, `css-clipping-and-masking`, `css-single-element-shapes`. Build a hover and focus transition on `transform` and `opacity`, one entrance animation, and a reduced-motion override.
8. Systems and production (12): `css-custom-properties`, `css-functions`, `css-css-design-patterns`, `css-backgrounds`, `css-shapes-for-floats`, `css-image-sprites`, `css-browser-support-prefixes`, `css-normalizing-browser-styles`, `css-internet-explorer-hacks`, `css-performance`, `css-cssom`, `css-cursor-styling`. Build light and dark tokens, `clamp()` fluid type, one repeated pattern, and remove layout-triggering animations.

Stage 1 and stage 5 cannot be skipped. Stages 2 to 4 can be tested out with the stage builds. Teach modern CSS first: `gap`, `aspect-ratio`, `clamp()`, logical properties, container queries. Flag IE-era advice as history. No `!important` as a fix. In this repo use tokens from `src/app/globals.css`; never hard-code a hex in a component. Contrast is 4.5:1 for body text and 3:1 for large text and UI borders. Motion uses `transform` and `opacity` only, 150 to 300ms, `ease-out`, and respects `prefers-reduced-motion`. The final check is `/projects/briefs/landing-page-build`. Treat `css-image-sprites`, `css-internet-explorer-hacks`, and `css-fragmentation` as read-only reference.
#### Path `js`
101 lessons in `content/docs/js-*.mdx`, ordered by the `order` field from 301 to 405. Chapter numbers run 1 to 105, but 26, 49, 63, and 85 are absent. Sort by `order`, not file name.

| Stage | Chapters | Focus | Check |
|---|---|---|---|
| 1 | 1-11 | values, types, strings, dates, comparison, conditions | Predict five outputs, including `typeof null` and `0 == ""`. |
| 2 | 12-18 | arrays, objects, math, bitwise, loops | Build a 20-line cart with `filter`, `map`, `reduce`. |
| 3 | 19-28 | functions, `this`, prototypes, classes, inheritance | Write a method that keeps `this` as a callback. |
| 4 | 29-30 | callbacks, timers, ordering | Predict a timer, a promise, and sync code. |
| 5 | 31-40 | regex, cookies, storage, JSON, AJAX, maps | Parse JSON, store one value, explain the sandbox limit. |
| 6 | 41-48 | generators, promises, sets, history, BOM | Convert a callback chain to promises with the same output. |
| 7 | 50-60 | strict mode, modules, scope, coercion, destructuring | Split a script into ES modules and fix a hoisting bug. |
| 8 | 61-80 | browser platform, symbols, patterns, storage, sockets | Ship a custom element, a Proxy wrapper, and a socket status panel. |
| 9 | 81-94 | async iteration, memory, CSS variables, File and Crypto APIs | Explain `await` in a loop versus `Promise.all`. |
| 10 | 95-105 | security, origins, errors, testing, linting, performance | Profile a slow loop and add one unit test. |

Pick the first lesson in band order not `done`. A named topic is taught, then the band resumes. A learner who already writes JavaScript may take five `interview` questions from the JavaScript domain; four correct skips stages 1 to 3 only.

The playground iframe is `sandbox="allow-scripts"` only, so it has an opaque origin and cannot use `localStorage`, cookies, IndexedDB, or same-origin requests. Say that plainly and give a page they can open locally. MDN is the tie-breaker for language behavior.
#### Path `auth`
10 technology pages: `auth-fundamentals`, `custom-auth`, `clerk`, `auth0`, `workos`, `better-auth`, `authjs`, `supabase-auth`, `firebase-auth`, `auth-ui`. 14 guides in `content/docs/auth-*.mdx`, order 501 to 514. The sequence is the seven-stage roadmap at `/roadmaps/auth`.

| Stage | Topics | Guides | Outcome |
|---|---|---|---|
| 1 | `auth-fundamentals`, `auth-ui` | `auth-authentication-vs-authorization`, `auth-sessions-cookies-tokens` | Draw the request lifecycle and mark authN and authZ. |
| 2 | `auth-fundamentals` | `auth-oauth-oidc-pkce` | Trace a Google sign-in and name state, nonce, PKCE, and redirect checks. |
| 3 | `clerk`, `auth0`, `workos` | `auth-clerk`, `auth-auth0`, `auth-workos` | Ship one provider with sign-in, sign-out, session UI, and one protected route. |
| 4 | `better-auth`, `authjs`, `supabase-auth`, `firebase-auth` | `auth-better-auth`, `auth-authjs`, `auth-supabase`, `auth-firebase` | Run email and social login with server-side session checks. |
| 5 | `custom-auth`, `auth-ui` | `auth-custom`, `auth-production-checklist` | Implement register, login, logout, reset, hashing, CSRF, and rate limits. |
| 6 | `auth-fundamentals`, `frontend-security` | `auth-rbac-abac`, `auth-multi-tenancy` | Enforce roles, ownership, and tenant scope in every query. |
| 7 | `auth-fundamentals`, `production-frontend`, `frontend-security` | `auth-production-checklist` | Apply the checklist, add monitoring, write an incident runbook. |

Teach the concept page before the provider guide. Stages 3 and 4 are menus: teach the provider the learner will ship with, not both. A deadline may start at stage 3 only after stage 1. Auth code is read-only here: the playground has no server, database, or secrets.

The invariants are not optional. Session cookies are `HttpOnly`, `Secure`, `SameSite=Lax` or `Strict`, with a CSRF token for writes, ID rotation on login, and server-side revocation on logout. Authorize on the server for every read and write. OAuth uses `state`, a `nonce` for OIDC, PKCE for public clients, and an exact redirect allowlist. No access or refresh token in `localStorage`. Passwords use Argon2id, or bcrypt at a measured cost. Sign-in errors are generic, unknown emails still hash a dummy password, and limits apply by IP and account. Secrets never go in client code or `NEXT_PUBLIC_*`. Tenant scope lives in the query, and missing and forbidden resources return the same response. Next.js 16 uses `proxy.ts`, not `middleware.ts`; translate provider guides that say middleware. Check provider facts against official docs and record the date.

## Output

- `teach`: one section, one example, one question, then the graded result and a `FRONTENDFUSION-LEARNING.md` update.
- `quiz`: the result card above and one prepended `UNDERSTANDING.md` section.
- `path`: one lesson, then a `FRONTENDFUSION-PATH.md` update.

## Rules

- Ground every claim in the lesson or official docs. If a lesson is stale, say so, link the doc, and mark it `revisit`.
- One question per turn in `teach` and `quiz`. Wait for the answer. Never answer your own question.
- No fake progress, no checked boxes the learner did not earn, no praise inflation, no emoji grades. Never claim an example ran unless it did; use "not runnable here" when there is no browser.
- The playground iframe is `sandbox="allow-scripts"` only. Never suggest `allow-same-origin`.
- Allow "skip", "slower", and "text only"; never time an answer; keep personal data and secrets out of every file. A wrong answer is information: state what is missing, show the smallest counterexample, then move on.
- Do not teach three lessons in one session unless the learner asks and the sections are trivial.
- `quiz` never mixes two domains in one score and never softens an accessibility or security error.

## Verify

```bash
test -f FRONTENDFUSION-LEARNING.md
grep -n "Current lesson:\|Current section:\|Next action:" FRONTENDFUSION-LEARNING.md
test -f "content/docs/<slug>.mdx"
git diff -- FRONTENDFUSION-LEARNING.md
grep -c "^## " UNDERSTANDING.md
grep -n "Path:\|Current:" FRONTENDFUSION-PATH.md
ls content/docs/html-*.mdx | wc -l   # 42 files, 41 lessons plus html-basics
ls content/docs/css-*.mdx | wc -l    # 58 files, 56 lessons plus hub and cheatsheet
ls content/docs/js-*.mdx | wc -l     # 101 lessons
ls content/docs/auth-*.mdx | wc -l   # 14 guides
```

- Every slug cited exists, and every checked section has an answer or a skip in the log.
- `Current section` is a real `##` heading in the current lesson.
- The diff touches only the file for the active mode.
- If any other repository file changed, run `npx tsx scripts/validate-content.ts`, `npm run lint`, and `npm run build`.
