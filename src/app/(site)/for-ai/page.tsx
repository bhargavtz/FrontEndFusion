import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "For AI",
  description:
    "A drop-in context kit that teaches any AI assistant how FrontEndFusion is designed, written, and built — so it ships work that matches the project instead of generic AI slop.",
  alternates: { canonical: "/for-ai" },
};

const files = [
  {
    title: "Master context",
    file: "frontendfusion.md",
    description:
      "Product, stack, repo map, data contracts, security rules, and the definition of done.",
  },
  {
    title: "Design system",
    file: "design-system.md",
    description:
      "Colours, type, spacing, surfaces, motion, accessibility, and the do/don't list.",
  },
  {
    title: "Design tokens",
    file: "design-tokens.json",
    description:
      "Machine-readable colour, type, spacing, radius, shadow, breakpoint, and motion tokens.",
  },
  {
    title: "Components",
    file: "components.md",
    description:
      "The component inventory and the rules for composing pages with it.",
  },
  {
    title: "Content contract",
    file: "content.md",
    description:
      "MDX frontmatter, data rules, writing voice, SEO, and the anti-slop checklist.",
  },
  {
    title: "Workflow",
    file: "workflow.md",
    description:
      "How to add a lesson, technology, roadmap, project, or demo, and how to verify it.",
  },
];

const installs = [
  {
    tool: "Claude Code / Claude",
    path: "CLAUDE.md",
    detail:
      "Copy frontendfusion.md to CLAUDE.md, or copy skills/frontendfusion into .claude/skills/.",
  },
  {
    tool: "Cursor",
    path: ".cursor/rules/frontendfusion.mdc",
    detail:
      "Paste frontendfusion.md into a project rule. Add design-system.md and components.md as extra rules if your plan allows.",
  },
  {
    tool: "GitHub Copilot",
    path: ".github/copilot-instructions.md",
    detail:
      "Paste the master context and link to the rest. Keep it under the size limit.",
  },
  {
    tool: "Windsurf",
    path: ".windsurf/rules/frontendfusion.md",
    detail:
      "Paste frontendfusion.md and add design-system.md as a second rule.",
  },
  {
    tool: "Any chat / generic LLM",
    path: "Attach the files",
    detail:
      "Upload frontendfusion.md and design-tokens.json, then ask the model to read both before writing code.",
  },
];

const prevents = [
  "Invented colours, shadows, and font stacks that ignore the design system.",
  "Placeholder sections, lorem ipsum, and fake examples.",
  "Duplicated content added just to fill a page.",
  "Hard-coded data that ignores the curriculum contracts.",
  "Examples that cannot run or are not labelled as non-runnable.",
  "Client-side authorization and secrets in the bundle.",
  "Changes that skip the build, lint, and content validator.",
];

export default function ForAiPage() {
  return (
    <main id="main-content" className="wrap page">
      <PageHeader
        eyebrow="Agent skill"
        title="Teach any AI how this project works"
        description="A drop-in context packet for Claude, ChatGPT, Cursor, Copilot, Windsurf, and any other assistant. Give it the kit once, and it can add pages, lessons, components, and examples that match the project instead of producing generic AI slop."
      />

      <div className="callout">
        <p>
          <strong>The contract:</strong> read the master context and tokens
          before writing code, reuse the existing components, never invent
          content, and verify with the build, lint, and content validator.
        </p>
      </div>

      <p className="next-link">
        Looking for installable agent skills?{" "}
        <Link href="/skills">Browse the skills catalog</Link> and install one or
        all with <code>npx skills add bhargavtz/FrontEndFusion</code>.
      </p>

      <section className="domain" aria-labelledby="files">
        <div className="domain__head">
          <h2 id="files">What&apos;s inside</h2>
          <p>
            Six context files and a token export. Download them from{" "}
            <code>/ai/</code> or read the{" "}
            <Link href="/ai/README.md">installation guide</Link>.
          </p>
        </div>
        <ul className="rows">
          {files.map((file) => (
            <li key={file.file}>
              <a
                className="row"
                href={`/ai/${file.file}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="row__main">
                  <span className="row__title">{file.title}</span>
                  <span className="row__desc">{file.description}</span>
                </span>
                <span className="row__meta">
                  <code>{file.file}</code>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="domain" aria-labelledby="install">
        <div className="domain__head">
          <h2 id="install">Install it</h2>
          <p>
            Pick the tool you use. The same master context works everywhere. For installable
            skills, see the <Link href="/skills">skills catalog</Link>.
          </p>
        </div>
        <ul className="rows">
          {installs.map((item) => (
            <li key={item.tool}>
              <div className="row">
                <span className="row__main">
                  <span className="row__title">{item.tool}</span>
                  <span className="row__desc">{item.detail}</span>
                </span>
                <span className="row__meta">
                  <code>{item.path}</code>
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p>
          <a
            className="btn btn--primary"
            href="/ai/frontendfusion-ai-kit.zip"
            download
          >
            Download the full kit (.zip)
          </a>{" "}
          <a
            className="btn btn--ghost"
            href="/ai/frontendfusion.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            Download the master context
          </a>
        </p>
      </section>

      <section className="domain" aria-labelledby="prompt">
        <div className="domain__head">
          <h2 id="prompt">The 10-second prompt</h2>
          <p>Paste this into any assistant before asking it to change the site.</p>
        </div>
        <pre className="plain-pre">
          <code>{`Read /ai/frontendfusion.md and /ai/design-tokens.json before writing anything.
Follow the design tokens and existing components. Do not invent content,
colours, sections, or APIs. Every example must run or be labelled.
Verify with npm run build, npm run lint, and npx tsx scripts/validate-content.ts.`}</code>
        </pre>
      </section>

      <section className="domain" aria-labelledby="prevents">
        <div className="domain__head">
          <h2 id="prevents">What it prevents</h2>
          <p>AI output fails in predictable ways. The kit closes those gaps.</p>
        </div>
        <ul className="plain-list">
          {prevents.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="domain" aria-labelledby="next">
        <div className="domain__head">
          <h2 id="next">Go further</h2>
        </div>
        <p>
          Read the{" "}
          <Link href="/ai/README.md">installation guide</Link>, browse the{" "}
          <Link href="/docs">documentation</Link>, or see the{" "}
          <Link href="/ai">AI development track</Link> for reviewing and
          verifying AI-generated work.
        </p>
      </section>
    </main>
  );
}
