---
name: frontendfusion
description: Build on the FrontEndFusion learning platform without AI slop. Use when adding pages, lessons, technology entries, roadmaps, project briefs, or components in this repo. Enforces the design tokens, data contracts, accessibility, security, and verification rules.
---

# FrontEndFusion skill

Use this skill when you are working inside the FrontEndFusion repository or asked to produce work that must match its standard. The goal is to prevent generic AI output: wrong colours, invented content, duplicated sections, empty placeholders, and unverified code.

## Read first

- `references/frontendfusion.md` — project context, stack, data contracts, anti-slop rules
- `references/design-system.md` — tokens, typography, surfaces, do/don't
- `references/components.md` — component inventory and usage
- `references/content.md` — MDX, data, writing voice, SEO
- `references/workflow.md` — how to add content and verify

## Quick start

1. Identify the change type: lesson, technology, roadmap, project brief, demo, snippet, or shared UI.
2. Open the matching data file or content folder. Do not hard-code lists in a page.
3. Use `var(--...)` tokens and existing classes; do not invent a second design system.
4. Write real content. No placeholders, no lorem ipsum, no fake examples.
5. Verify:

```bash
npm run build
npm run lint
npx tsx scripts/validate-content.ts
```

6. Spot-check the touched route in a browser, in both themes, at 320px, with keyboard focus.

## Hard rules

- Never hard-code a colour, shadow, or font stack. Use the tokens.
- Never add `allow-same-origin` to the playground iframe.
- Never put secrets in client code or `NEXT_PUBLIC_*`.
- Never ship an example that cannot run unless it is clearly labelled.
- Never add empty sections or "coming soon".
- Never duplicate content to fill space.
- Authorize on the server; hiding UI is not security.
- Use official docs links for provider APIs and versions.

## Output checklist

- [ ] The page has one job.
- [ ] Every section has real content.
- [ ] Code examples are accurate and runnable, or labelled.
- [ ] Tokens and shared classes are used.
- [ ] Both themes and 320px work.
- [ ] Build, lint, and validator pass.
- [ ] No console errors on the touched route.
