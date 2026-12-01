export type Skill = {
  name: string;
  version: string;
  description: string;
  say: string;
  writes: string;
};

export type SkillGroup = {
  id: string;
  title: string;
  blurb: string;
  skills: Skill[];
};

/**
 * Installable Agent Skills for FrontEndFusion.
 * Six skills, each covering a whole job instead of one narrow step.
 * Canonical files live in `skills/<name>/SKILL.md`.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: "start",
    title: "Start",
    blurb: "Use this once, on your first day with the curriculum.",
    skills: [
      {
        name: "start",
        version: "1.0.0",
        description:
          "Interviews you about goals and time, runs a short placement check, picks the right roadmap and first lesson, and writes a study plan the other skills follow.",
        say: "start learning set up my plan",
        writes: "FRONTENDFUSION-LEARNING.md",
      },
    ],
  },
  {
    id: "learn",
    title: "Learn and practise",
    blurb: "Teach, quiz, build projects, and practise interviews.",
    skills: [
      {
        name: "learn",
        version: "1.0.0",
        description:
          "Teaches any path (HTML, CSS, JavaScript, Auth) one section at a time, quizzes you, explains what was missed, and records progress in one plan file.",
        say: "/learn teach me the next CSS lesson",
        writes: "FRONTENDFUSION-LEARNING.md",
      },
      {
        name: "practice",
        version: "1.0.0",
        description:
          "Guides a project brief stage by stage with hints only, or runs an interview session one question at a time with grading and follow-ups.",
        say: "practice build the calculator with me",
        writes: "PRACTICE.md",
      },
    ],
  },
  {
    id: "make",
    title: "Make and verify",
    blurb: "Add content that matches the project, then prove it works.",
    skills: [
      {
        name: "author",
        version: "1.0.0",
        description:
          "Adds or edits a lesson, technology page, or roadmap. Applies the design tokens, content contract, and valid slug rules before writing.",
        say: "author add a lesson about CSS container queries",
        writes: "content/docs/<slug>.mdx or src/data/...",
      },
      {
        name: "verify",
        version: "1.0.0",
        description:
          "Runs build, lint, and the content validator, then spot-checks the touched routes, themes, 320px layout, keyboard focus, and search.",
        say: "verify my changes",
        writes: "Nothing. It runs checks and reports.",
      },
    ],
  },
  {
    id: "explain",
    title: "Explain",
    blurb: "Teach the project to a developer from a link.",
    skills: [
      {
        name: "mentor",
        version: "1.0.0",
        description:
          "Reads a FrontEndFusion link and explains the product, structure, design system, data contracts, and workflow to a developer with real paths and no invented APIs.",
        say: "use mentor and explain this page",
        writes: "Nothing. It explains.",
      },
    ],
  },
];

export const skills = skillGroups.flatMap((group) => group.skills);

export const getSkill = (name: string) =>
  skills.find((skill) => skill.name === name);
