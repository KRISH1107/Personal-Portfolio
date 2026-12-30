import AreaHeader from "@/components/AreaHeader";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/lib/projects";

export default function ProjectsSection() {
  return (
    <section id="projects" className="world-section" aria-labelledby="projects-title">
      <AreaHeader id="projects-title" title="Projects" place="Perkins + Rubenstein Libraries" view={{ x: 690, y: 170 }}>
        A few things I&apos;ve built while learning, exploring, and sometimes breaking stuff.
      </AreaHeader>
      <div className="mx-auto w-full max-w-5xl px-5 py-14">
        <p className="mb-6 max-w-2xl text-lg text-zinc-200">
          I build data-driven web apps, dabble in machine learning, and love turning messy ideas
          into polished products.
        </p>
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
