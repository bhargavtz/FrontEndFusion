import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { CopyCommand } from "@/components/copy-command";
import { skillGroups, skills } from "@/data/skills";

export const metadata: Metadata = {
  title: "Agent skills",
  description:
    "Installable Agent Skills that teach any AI assistant the FrontEndFusion curriculum, design system, and workflow. Install one or all, then ask the agent to teach, quiz, build, or verify.",
  alternates: { canonical: "/skills" },
};

const REPO = "https://github.com/bhargavtz/FrontEndFusion";
const INSTALL_ALL = "npx skills add bhargavtz/FrontEndFusion";

export default function SkillsPage() {
  return (
    <main id="main-content" className="wrap page">
      <PageHeader
        eyebrow="Agent skills"
        title="Skills for your coding agent"
        description="A skill is a short instruction file. Your agent reads it when your request matches, then follows its steps. These skills teach the curriculum, test your level, guide projects, and keep every output on-brand."
      />

      <section className="callout" aria-labelledby="install-all">
        <h2 id="install-all" className="subhead">
          Install all {skills.length}
        </h2>
        <p>
          One command, then ask your agent to teach, quiz, build, or verify.
          Works with Claude, Cursor, Codex, OpenClaw, Hermes, or any agent that
          reads <code>SKILL.md</code>.
        </p>
        <div className="split">
          <pre className="plain-pre">
            <code>{INSTALL_ALL}</code>
          </pre>
          <CopyCommand text={INSTALL_ALL} label="Copy install" />
        </div>
        <p className="muted">
          One skill: <code>--skill &lt;name&gt;</code>. List them:{" "}
          <code>--list</code>. Each skill lives in{" "}
          <code>skills/&lt;name&gt;/SKILL.md</code>.
        </p>
        <p>
          <a className="btn btn--ghost" href="/ai/frontendfusion-skills.zip" download>
            Download all skills (.zip)
          </a>
        </p>
      </section>

      {skillGroups.map((group) => (
        <section
          key={group.id}
          className="domain"
          aria-labelledby={`skills-${group.id}`}
        >
          <div className="domain__head">
            <h2 id={`skills-${group.id}`}>{group.title}</h2>
            <p>{group.blurb}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {group.skills.map((skill) => {
              const install = `npx skills add bhargavtz/FrontEndFusion --skill ${skill.name}`;
              return (
                <article key={skill.name} className="hub-card">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <h3 className="m-0 font-mono text-base font-semibold">
                      /{skill.name}
                    </h3>
                    <span className="tag">v{skill.version}</span>
                  </div>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    {skill.description}
                  </p>
                  <dl className="facts mt-3">
                    <div>
                      <dt>Say</dt>
                      <dd>{skill.say}</dd>
                    </div>
                    <div>
                      <dt>Writes</dt>
                      <dd>{skill.writes}</dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <CopyCommand text={install} label="Copy install" />
                    <a
                      className="btn btn--ghost"
                      href={`${REPO}/blob/main/skills/${skill.name}/SKILL.md`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Read SKILL.md
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      <section className="domain" aria-labelledby="loader">
        <div className="domain__head">
          <h2 id="loader">How agents load skills</h2>
          <p>
            The agent always holds every skill&apos;s name and description. It
            reads the full <code>SKILL.md</code>, then the references it names,
            only when a request matches. That is why the descriptions are
            specific and the bodies stay short.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="hub-card">
            <h3 className="m-0 text-base font-semibold">Always loaded</h3>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              6 descriptions, one per skill. This is the routing layer: it
              decides whether a request is a lesson, a quiz, a project, or a
              content change.
            </p>
          </div>
          <div className="hub-card">
            <h3 className="m-0 text-base font-semibold">Loaded on demand</h3>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              The full instructions and references for the matched skill. The
              agent reads only what the task needs, so context stays small.
            </p>
          </div>
        </div>
      </section>

      <section className="domain" aria-labelledby="why">
        <div className="domain__head">
          <h2 id="why">Why these skills exist</h2>
          <p>
            Generic AI output fails in predictable ways: invented colours,
            placeholder sections, fake examples, and code that ignores the
            project. These skills give the agent the real design tokens, data
            contracts, writing rules, and verification commands before it
            writes a line.
          </p>
        </div>
        <ul className="plain-list">
          <li>
            Start with <code>start</code> to write a plan.
          </li>
          <li>
            Use <code>learn</code> for any path: HTML, CSS, JavaScript, or
            Auth.
          </li>
          <li>
            Use <code>practice</code> for projects and interview questions.
          </li>
          <li>
            Use <code>author</code> before writing a lesson, technology, or
            roadmap.
          </li>
          <li>
            Use <code>verify</code> before claiming a change is done.
          </li>
        </ul>
        <p>
          Prefer a single context file?{" "}
          <Link href="/for-ai">Download the AI kit</Link>. It contains the same
          rules as one master context, a token export, and a zip.
        </p>
      </section>
    </main>
  );
}
