# FrontEndFusion AI kit

The context kit teaches any AI assistant how this project thinks. The separate **skills catalog** contains six installable Agent Skills for learning, practising, authoring, verifying, and explaining the curriculum.

## What's inside

| File | Purpose |
|---|---|
| `frontendfusion.md` | Master context: product, stack, repo map, data contracts, rules, definition of done |
| `design-system.md` | Tokens, typography, surfaces, do/don't, accessibility |
| `design-tokens.json` | Machine-readable colour, type, spacing, radius, shadow, motion tokens |
| `components.md` | Component inventory and composition rules |
| `content.md` | MDX, data, writing voice, SEO, anti-slop checklist |
| `workflow.md` | How to add lessons, technologies, roadmaps, projects, and verify |

## Install the context kit

### Claude Code / Claude

```bash
cp public/ai/frontendfusion.md CLAUDE.md
```

### Cursor

Create `.cursor/rules/frontendfusion.mdc` and paste `frontendfusion.md`. Add `design-system.md` and `components.md` as extra rules if your plan allows.

### GitHub Copilot

Create `.github/copilot-instructions.md` and paste `frontendfusion.md`. Keep it under the size limit; link to the other files rather than pasting everything.

### Windsurf

Create `.windsurf/rules/frontendfusion.md` and paste `frontendfusion.md`.

### Any chat / generic LLM

Attach `frontendfusion.md` and `design-tokens.json`, then ask the model to read both before writing code.

## Install the skills

The skills live in `skills/` at the repository root and are catalogued at `/skills`.

```bash
npx skills add bhargavtz/FrontEndFusion
```

One skill:

```bash
npx skills add bhargavtz/FrontEndFusion --skill learn
```

Six skills:

- `start` — goals, level, plan
- `learn` — teach or quiz any path
- `practice` — projects and interview practice
- `author` — add lessons, technologies, roadmaps
- `verify` — build, lint, validator, browser checks
- `mentor` — explain the project from a link

## The 10-second anti-slop prompt

```text
Read frontendfusion.md and design-tokens.json before writing anything.
Follow the design tokens and existing components. Do not invent content,
colours, sections, or APIs. Every example must run or be labelled.
Verify with npm run build, npm run lint, and the content validator.
```

## Verify the AI's work

- [ ] It read `frontendfusion.md` and the relevant reference file.
- [ ] It used `var(--...)` tokens, not hex values.
- [ ] It reused existing components and classes.
- [ ] It did not add placeholder sections or fake examples.
- [ ] It ran the build, lint, and content validator.
- [ ] It checked the touched route in a browser.

## Keep the kit current

When the design system or data contracts change, update these files in the same pull request. The kit is part of the product, not a one-off export.
