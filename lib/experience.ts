export type ExperienceEntry = {
  /** e.g. "Software Engineering Intern" */
  title: string;
  /** e.g. company, lab or school */
  org: string;
  /** e.g. "Summer 2026" */
  dates?: string;
  location?: string;
  summary: string;
  highlights?: string[];
  href?: string;
};

/**
 * Jobs, internships, research, TA roles… newest first.
 * Anything added here shows up as its own chapter on /experience.
 *
 * {
 *   title: "Software Engineering Intern",
 *   org: "Company",
 *   dates: "Summer 2026",
 *   summary: "What you worked on.",
 *   highlights: ["Something you shipped"],
 * }
 */
export const roles: ExperienceEntry[] = [];

export const education: ExperienceEntry[] = [
  {
    title: "BS in Computer Science",
    org: "Duke University",
    dates: "Third year",
    location: "Durham, NC",
    summary:
      "Studying computer science, and putting it to work in side projects along the way.",
  },
];
