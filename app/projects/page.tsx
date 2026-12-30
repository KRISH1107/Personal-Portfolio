import type { Metadata } from "next";
import AreaHeader from "@/components/AreaHeader";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "A selection of projects I've built — web apps, ML experiments, and computer vision tools.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects",
    description:
      "A selection of projects I've built — web apps, ML experiments, and computer vision tools.",
    url: "/projects",
  },
};

export default function ProjectsPage() {
  return (
    <main>
      <AreaHeader title="Projects" place="Perkins + Rubenstein Libraries" view={{ x: 690, y: 170 }}>
        A few things I&apos;ve built while learning, exploring, and sometimes breaking stuff.
      </AreaHeader>
      <div className="mx-auto grid w-full max-w-5xl gap-5 px-5 py-14 md:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </main>
  );
}
