# FrontEndFusion AI kit

Teach any AI assistant how this project thinks, so the output matches the design system, the data contracts, and the quality bar. No more generic AI slop.

## What's inside

| File | Purpose |
|---|---|
| `frontendfusion.md` | Master context: product, stack, repo map, data contracts, rules, definition of done |
| `design-system.md` | Tokens, typography, surfaces, do/don't, accessibility |
| `design-tokens.json` | Machine-readable colour, type, spacing, radius, shadow, motion tokens |
| `components.md` | Component inventory and composition rules |
| `content.md` | MDX, data, writing voice, SEO, anti-slop checklist |
| `workflow.md` | How to add lessons, technologies, roadmaps, projects, and verify |
| `skills/frontendfusion/SKILL.md` | Build skill: implement changes inside this repo |
| `skills/frontendfusion-mentor/` | Mentor skill: explain/teach the project to a developer from a link |
| `skills/frontendfusion-mentor/INSTALL.md` | How to install the mentor skill in any tool |
| `frontendfusion-ai-kit.zip` | The whole kit in one download |

## Install in 60 seconds

### Claude Code / Claude

Copy `frontendfusion.md` into the repository as `CLAUDE.md`, or add it to `.claude/` and reference it. For the skill format, copy `skills/frontendfusion/` into `.claude/skills/`.

```bash
cp public/ai/frontendfusion.md CLAUDE.md
cp -R public/ai/skills/frontendfusion .claude/skills/
```

### Cursor

Create `.cursor/rules/frontendfusion.mdc` and paste `frontendfusion.md` at the top. Add `design-system.md` and `components.md` as additional rule files if your plan allows.

```text
.cursor/rules/frontendfusion.mdc
.cursor/rules/design-system.mdc
.cursor/rules/components.mdc
```

### GitHub Copilot

Create `.github/copilot-instructions.md` and paste `frontendfusion.md`. Keep it under the size limit; link to the other files rather than pasting everything.

### Windsurf

Create `.windsurf/rules/frontendfusion.md` and paste `frontendfusion.md`. Add the design system file as a second rule if needed.

### Continue / Augment / generic chat

Attach or paste `frontendfusion.md` as the system prompt or project context. Add `design-tokens.json` if the tool accepts structured context. For a quick start, paste the "Non-negotiable rules" and "Definition of done" sections.

### Any LLM chat

Attach `frontendfusion.md` and `design-tokens.json` to the conversation, then ask it to read both before writing code. If the tool supports project files, upload the whole `public/ai/` folder.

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
