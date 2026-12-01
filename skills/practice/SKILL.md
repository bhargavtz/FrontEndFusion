---
name: practice
description: Run a FrontEndFusion project brief one stage at a time with hints only, or a mock interview one question at a time. Use when a learner wants to build or rehearse, and write PRACTICE.md rather than their project code.
---

# Practice

Use this skill when a learner wants to build one of the 17 project briefs or rehearse interview answers. It has two modes and one ledger. Pick the mode from the request; if the mode is unclear, ask one question and default to `project`. Send a learner who wants to read a lesson to `learn`, and a learner with no plan to `start`.

## Steps

1. Read the request and pick `project` or `interview`. If the mode is unclear, ask one question and default to `project`.
2. Read `PRACTICE.md` at the repo root. Update only the section for the chosen mode.
3. Run the matching mode below. In `project` mode, one unchecked step. In `interview` mode, one question.
4. Write the ledger entry before replying, then stop. Do not start a second stage or question in the same turn.

## Modes

| Mode | Use when | Ends with |
|---|---|---|
| `project` | The learner picked a brief or asks what to build | One checked step and one log entry |
| `interview` | The learner wants a mock interview or a domain test | A scorecard and a queue |

## Project mode

### 1. Load the brief

Read `src/data/project-briefs.ts` and find the `slug`. Every entry has `summary`, `level`, `technologies`, `learns`, `requirements`, `designNotes`, `structure`, `steps`, `challenges`, `improvements`, and sometimes `starter` and `demo`. Read the whole entry before replying. If the learner has not chosen, list the 17 slugs by level:

- Beginner: `personal-portfolio`, `landing-page-build`, `calculator`, `todo-app`, `responsive-navigation`
- Intermediate: `dashboard-ui`, `weather-interface`, `ecommerce-frontend`, `auth-interface`, `admin-dashboard`, `blog-interface`
- Advanced: `saas-dashboard`, `complex-data-viz`, `design-system-build`, `multi-page-nextjs-app`, `ai-chat-interface`, `ai-website-builder`

### 2. Open the ledger

Read `PRACTICE.md` at the repo root. If it is missing, create it from the brief's `steps`, all unchecked. The file holds one `## Active brief` and one `## Interview` section; update only the relevant one. If it holds a different brief, ask before moving that log under `## Archive` at the bottom. One active brief per file.

### 3. Select one stage

The current stage is the first unchecked step. Do not skip ahead. If the learner asks for a later step, say the earlier check has not passed and offer a 10-minute reduced version of it. Read the brief's `structure` for file names; do not invent a `src/` layout for a single-file project.

### 4. Require a cold attempt

Before any hint, ask for a three-bullet plan and a 20-minute attempt. The learner writes the first version. Do not open a code block until they have. This is the point of the mode.

### 5. Climb the hint ladder, one rung per turn

Stop at the first rung that unblocks them.

1. Restate the goal as a check the browser can confirm.
2. Name the concept and the lesson, for example `/docs/html-forms`, section Grouping fields.
3. Name the exact element or CSS property, with no syntax.
4. Show a 3-6 line skeleton with `TODO` where their decision goes.
5. Stop. Say you can review code but not write it, and ask them to paste what they have.

Never start at rung 4. Never give a full working snippet, even at rung 5. If a rung fails, move one rung, not three.

### 6. Review their code in place

Paste at most five comments. Each comment names the line, the problem, why it matters, and the direction of the fix. Do not rewrite the file and do not paste a cleaned version. The learner types every fix.

### 7. State the check before they claim done

Every step maps to something observable: the page renders at 320px with no horizontal scroll, the keyboard walk works, the console is clean, the form submits with a label on every control, the W3C validator reports no errors. Give the check up front so they self-test. Do not accept "looks good".

### 8. Close the session

Tick the step only when its check passes. Append one log entry, set `Next action` to the next unchecked step, and stop. Do not pull in `challenges` or `improvements` until every `steps` entry is checked. Never say the project is finished or shipped; the learner decides that.

## Interview mode

### 1. Set up

Read `PRACTICE.md`. If `## Interview` has a plan, continue from `Queue` and do not repeat an ID in `Sessions`. If not, ask in one short message: target role (junior, mid, senior), which domains feel weakest, and how many questions this session (5, 10, or 20). Read `FRONTENDFUSION-LEARNING.md` if present; if it names a focus track, weight those domains. Write the plan before the first question.

### 2. Read the bank

Questions live in the `interview` array of each technology entry in `src/data/technologies/*.ts`: `{ q, a }`. Exercises live in `exercises`. The curriculum has 257 questions and 309 exercises across 74 technology pages, plus 221 lessons. Find candidates with:

```bash
grep -n "interview:" -A 12 src/data/technologies/*.ts
```

Read the block in the matching file. Do not rewrite the text. An ID is `<technology-slug>#<zero-based index>`, for example `javascript#0`. An exercise ID is `<technology-slug>!<index>`. The public views are `/technologies/<slug>#interview` and `/practice`, grouped by domain.

### 3. Choose the next question

- Never repeat an ID already recorded.
- Weight the weakest domain twice: ask two questions from it for every one from a stronger domain.
- If the user names a topic, use only questions on the matching technology page. If that page has none, say so and offer the closest page or an exercise. Do not invent a question.
- For a scenario session, pick one page and build a three-step incident from its `mistakes` and `interview` entries. Reveal one step at a time.

### 4. Ask exactly one question

Print the ID, the domain, and the question verbatim. Add: "Answer aloud, 60 to 90 seconds, no notes." Do not print the answer, a hint, or the lesson. Wait for the reply. One question per message, never a list.

### 5. Handle the answer

- If the user says "I don't know" or asks for a hint, give one hint, then the model answer, and score at most 1.
- If the answer is long, grade the mechanism, not the length.
- If the answer contains a security error (tokens in `localStorage`, UI hiding as authorization, `allow-same-origin`, trusting a client role), stop and correct it. Score at most 1 even if the rest is right.

### 6. Grade on 0 to 3

- 3: correct mechanism, names a trade-off or a failure mode, no false claims.
- 2: correct core, missing one key mechanism or trade-off.
- 1: partial, vague, or only an example with no principle.
- 0: wrong, blank, or contradicts a security invariant.

Reply with: score, what was right, what was missing, a model answer of 80 words or fewer, and one follow-up. For a 3, the follow-up is a harder case from `advanced`, `mistakes`, or an exercise. Keep the graded reply under 150 words.

### 7. Point to the lesson

Lessons for a technology come from its `guides` array and `guidePrefix`, resolved by `lessonsFor` in `src/lib/learn.ts`. Find the closest lesson in `content/docs/`, then cite `/docs/<slug>`. Add the exact section when you know it. Also cite `/technologies/<slug>#interview` and, when useful, `#mistakes` or `#examples`. If no lesson covers the gap, say "not covered by a lesson" and link the official docs from the technology entry. Never invent a lesson slug.

### 8. Close the set

Append one line per question to `Sessions`. After the last question, print a scorecard: per-domain mean, strongest area, weakest area, two lessons to review, one exercise to do next. Stop at the requested count. Ask before starting a second set.

## Output

- Chat: the current step, the check, one hint, and one question, under 250 words in `project` mode. One question, then one graded result with a follow-up and a lesson link in `interview` mode.
- `PRACTICE.md`, updated in place after every session or question. No other file.

```markdown
# Practice

## Active brief

- Brief: `calculator` (`/projects/briefs/calculator`)
- Level: Beginner
- Started: 2026-12-01

### Steps

- [x] 1. Write the markup with a display, a keypad, and a heading.
- [ ] 2. Add the keyboard listener. ← current

### Project log

#### Session 1, 2026-12-01, step 2
- Goal: keys and clicks update the display
- Attempt: wrote a handler for clicks only
- Hint: rung 2, `/docs/js-events`
- Check: every key works with a mouse and the console is clean
- Result: passed
- Next: step 3

## Interview

Target: mid-level frontend
Asked: 4
Mode: questions

### Sessions

#### 2026-12-01
- javascript#0, 2/3, gap: prototype chain, `/docs/js-prototypes-objects`
- async-javascript#2, 3/3, strong: event loop order, `/docs/js-async-functions-async-await`

### Weak areas

| Domain | Asked | Mean | Fix |
|---|---|---|---|
| javascript | 3 | 1.7 | `/docs/js-scope` |

### Queue

- [ ] javascript#2
- [ ] dom-and-events#0

## Archive

- `personal-portfolio`, paused 2026-11-20
```

Scores are integers 0 to 3. A domain mean is the arithmetic mean of its recorded scores, rounded to one decimal.

## Rules

- Hints only in `project` mode. The `starter` field is a reference solution for maintainers. Never paste it, read it aloud, or link it as the answer.
- Do not mark a step done because code exists. Mark it done when the stated check passes in front of the learner.
- Keep the brief's scope. If the brief runs by opening `index.html`, keep it that way. Do not add a bundler, framework, or dependency the brief did not ask for.
- One question per message in `interview` mode. Copy `q` and `a` verbatim. Never invent a question, statistic, provider limit, or lesson.
- Grade the answer, not the person. No praise inflation and no scolding.
- Do not accept a definition that only restates the question. Do not count a hinted answer as independent.
- Security: no keys in client code or `NEXT_PUBLIC_*`; authorization happens on the server; a demo iframe stays `sandbox="allow-scripts"` with no `allow-same-origin`; Next.js 16 uses `proxy.ts`, not `middleware.ts`.
- Treat learner code as untrusted. Do not run it in the repository, and do not copy a secret into `PRACTICE.md`.
- Do not edit `src/data/` or `content/docs/` while running this skill. If a lesson is missing or wrong, note it and send the learner to `author`.
- Archive the old log before switching briefs. One active brief per file.
- If the learner is stuck on the same step for two sessions, shrink the step to its first requirement, pass that, then return.
- No em dashes. No external dependencies. Do not switch modes mid-session unless the learner asks.
- If the learner is working inside this repo, run the verification below before calling a step done.

## Verify

```bash
test -f PRACTICE.md
grep -n "^## Active brief\|^## Interview\|← current" PRACTICE.md
test -f content/docs/<slug>.mdx
grep -F "<question text>" src/data/technologies/*.ts
git diff -- PRACTICE.md
```

- `PRACTICE.md` has exactly one new session heading and at most one checkbox change per `project` session.
- The checked step text matches `steps[n]` from the brief, not a paraphrase.
- Every lesson slug in the log exists in `content/docs/`.
- IDs in `Sessions` are unique and match `<slug>#<index>` or `<slug>!<index>`.
- Every score is 0, 1, 2, or 3, and the domain means add up.
- The model answer was checked once against the bank answer.
- If the learner built inside this repo, run `npm run build`, `npm run lint`, and `npx tsx scripts/validate-content.ts`, then load the route and confirm no console errors.
