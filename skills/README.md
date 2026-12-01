# FrontEndFusion agent skills

Six installable skills that teach any AI assistant the FrontEndFusion curriculum, design system, and workflow. Fewer skills, each covering a whole job.

## Install

```bash
npx skills add bhargavtz/FrontEndFusion
```

One skill:

```bash
npx skills add bhargavtz/FrontEndFusion --skill learn
```

List them:

```bash
npx skills add bhargavtz/FrontEndFusion --list
```

Works with Claude, Cursor, Codex, OpenClaw, Hermes, or any agent that reads `SKILL.md`.

## Catalog

| Skill | What it does | Writes |
|---|---|---|
| `start` | Goals, level check, plan, first lesson | `FRONTENDFUSION-LEARNING.md` |
| `learn` | Teach or quiz any path: HTML, CSS, JavaScript, Auth | `FRONTENDFUSION-LEARNING.md` |
| `practice` | Project briefs with hints, or interview practice | `PRACTICE.md` |
| `author` | Add or edit a lesson, technology, or roadmap | content/data files |
| `verify` | Build, lint, validator, browser spot checks | Nothing |
| `mentor` | Explain the project to a developer from a link | Nothing |

## Structure

```text
skills/
├── start/SKILL.md
├── learn/SKILL.md
├── practice/SKILL.md
├── author/SKILL.md
├── verify/SKILL.md
└── mentor/SKILL.md
```

Each skill has `name` and `description` frontmatter. Keep those in sync with the folder name. The site catalog lives at `/skills`.
