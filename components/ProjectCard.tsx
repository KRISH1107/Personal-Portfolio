import Link from "next/link";
import type { Project } from "@/lib/projects";

type ProjectCardProps = {
  project: Project;
};

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="frame frame-card frame-link relative flex flex-col gap-4 [--px:2px]">
      <div className="flex items-start gap-4 px-1 pt-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/art/item-${project.slug}.png`} alt="" width={72} height={72} className="pixelated shrink-0" />
        <div>
          <h3 className="title text-2xl">
            {/* stretched link: the whole panel opens the project */}
            <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0">
              {project.title}
            </Link>
          </h3>
          <p className="mt-1 leading-snug wrap-anywhere text-zinc-200">{project.blurb}</p>
        </div>
      </div>
      <ul className="flex flex-wrap gap-2.5 px-2">
        {project.tags.map((tag) => (
          <li key={tag} className="chip">
            {tag}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between px-1 font-bold">
        <span className="flex items-center gap-2 text-gold" aria-hidden="true">
          <span className="caret" /> View project
        </span>
        {project.github && (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.title} on GitHub`}
            className="relative z-1 px-2 py-1 text-zinc-300 hover:text-gold"
          >
            GitHub →
          </a>
        )}
      </div>
    </article>
  );
}
