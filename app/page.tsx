import Link from "next/link";
import CampusHero from "@/components/CampusHero";
import HobbyCard from "@/components/HobbyCard";
import ProjectCard from "@/components/ProjectCard";
import { hobbies } from "@/lib/hobbies";
import { academicYearProgress } from "@/lib/profile";
import { projects } from "@/lib/projects";

/** Keeps the XP bar current without a redeploy. */
export const revalidate = 86400;

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <CampusHero xp={academicYearProgress(new Date())} />

      <section className="mx-auto w-full max-w-5xl px-5 pt-16" aria-labelledby="projects">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="projects" className="display text-4xl">
              Quest log
            </h2>
            <p className="mt-2 max-w-2xl text-zinc-200">
              I build data-driven web apps, dabble in machine learning, and love turning messy
              ideas into polished products.
            </p>
          </div>
          <Link href="/projects" className="btn frame frame-btn">
            <span className="caret" aria-hidden="true" />
            All projects
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-5 py-16" aria-labelledby="side-quests">
        <h2 id="side-quests" className="display mb-6 text-4xl">
          Side quests
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          {hobbies.map((hobby) => (
            <HobbyCard key={hobby.slug} hobby={hobby} />
          ))}
        </div>
      </section>
    </main>
  );
}
