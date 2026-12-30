import { projects, type Project } from "@/lib/projects";

export type SkillGroup = { title: string; note: string; skills: string[] };

export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    note: "What I write",
    skills: ["Python", "TypeScript"],
  },
  {
    title: "Web",
    note: "What people see",
    skills: ["React", "Next.js", "Tailwind CSS"],
  },
  {
    title: "Backend + Data",
    note: "What keeps it running",
    skills: ["FastAPI", "PostgreSQL", "Node", "Express"],
  },
  {
    title: "ML + Vision",
    note: "What makes it smart",
    skills: ["scikit-learn", "XGBoost", "OpenCV", "MediaPipe"],
  },
];

/** Projects that list this skill as a tag: evidence instead of made-up ratings. */
export function projectsUsing(skill: string): Project[] {
  return projects.filter((project) => project.tags.includes(skill));
}
