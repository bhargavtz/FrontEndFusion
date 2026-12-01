# Install the FrontEndFusion mentor skill

This skill teaches an AI agent how to explain FrontEndFusion to a developer. Install it once, share a link, and the agent can give grounded, slop-free guidance.

## Skill link

```text
https://frontendfusion.pages.dev/ai/skills/frontendfusion-mentor/SKILL.md
```

## Claude Code

From the repository root:

```bash
mkdir -p .claude/skills
curl -L https://frontendfusion.pages.dev/ai/skills/frontendfusion-mentor/SKILL.md \
  -o .claude/skills/frontendfusion-mentor/SKILL.md
mkdir -p .claude/skills/frontendfusion-mentor/references
for f in frontendfusion design-system components content workflow; do
  curl -L "https://frontendfusion.pages.dev/ai/skills/frontendfusion-mentor/references/$f.md" \
    -o ".claude/skills/frontendfusion-mentor/references/$f.md"
done
```

Or download the full kit and copy `skills/frontendfusion-mentor/` into `.claude/skills/`.

## Cursor

Create `.cursor/rules/frontendfusion-mentor.mdc` and paste the contents of `SKILL.md` (without the frontmatter lines if Cursor requires plain rules). Add the `references/*.md` files as additional rule files if your setup supports them.

## GitHub Copilot

Create `.github/copilot-instructions.md` and paste `SKILL.md`. Keep it concise; link to `references/` for the deeper material.

## Windsurf

Create `.windsurf/rules/frontendfusion-mentor.md` and paste `SKILL.md`.

## Any Agent Skills-compatible tool

Point the tool at the skill link above or at the `frontendfusion-mentor/` folder inside `frontendfusion-ai-kit.zip`.

## Use it

Share a link and ask:

```text
Use the frontendfusion-mentor skill. Here is a link:
https://frontendfusion.pages.dev/technologies/better-auth

Explain this to a developer who wants to add Better Auth to a project.
Teach the mental model, the data contract, the design rules, and how to verify.
```

The agent should answer with real file paths and commands from this project, never invented APIs or generic filler.

## What it prevents

- invented colours, fonts, shadows, APIs, and version numbers
- placeholder sections and fake examples
- generic AI prose with no project-specific facts
- advice that ignores the data contracts or security rules
- "done" claims without build, lint, and content validation
