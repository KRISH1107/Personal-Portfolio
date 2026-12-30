import type { Metadata } from "next";
import Link from "next/link";
import AreaHeader from "@/components/AreaHeader";
import { projectsUsing, skillGroups } from "@/lib/skills";

const description = "The languages, frameworks and ML tools Krish Patel works with, and where each one has been used.";

export const metadata: Metadata = {
  title: "Skills",
  description,
  alternates: { canonical: "/skills" },
  openGraph: { title: "Skills", description, url: "/skills" },
};

export default function SkillsPage() {
  return (
    <main>
      <AreaHeader title="Skills" place="Academic Quad" view={{ x: 690, y: 262 }}>
        What I work with, and the projects where I&apos;ve put it to use.
      </AreaHeader>

      <div className="mx-auto grid w-full max-w-5xl gap-5 px-5 py-14 md:grid-cols-2">
        {skillGroups.map((group) => (
          <section key={group.title} className="frame frame-card">
            <div className="px-2 py-1">
              <h2 className="title text-2xl">{group.title}</h2>
              <p className="text-zinc-300">{group.note}</p>
              <ul className="mt-4 flex flex-col">
                {group.skills.map((skill) => {
                  const used = projectsUsing(skill);
                  return (
                    <li
                      key={skill}
                      className="flex flex-wrap items-baseline justify-between gap-x-4 border-t-2 border-zinc-900 py-2.5"
                    >
                      <span className="text-lg font-bold">{skill}</span>
                      <span className="flex flex-wrap gap-x-3 text-sm">
                        {used.map((project) => (
                          <Link
                            key={project.slug}
                            href={`/projects/${project.slug}`}
                            className="text-sky underline decoration-2 underline-offset-4 hover:text-gold"
                          >
                            {project.title}
                          </Link>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
