import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import AreaHeader from "@/components/AreaHeader";
import { projects } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

type ProjectDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return { title: "Project not found" };
  }

  const url = `/projects/${project.slug}`;
  return {
    title: project.title,
    description: project.blurb,
    alternates: { canonical: url },
    openGraph: {
      title: project.title,
      description: project.blurb,
      url,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];

  return (
    <main>
      <AreaHeader title={project.title} place="Perkins + Rubenstein Libraries" view={{ x: 690, y: 170 }} />

      <div className="mx-auto w-full max-w-5xl px-5 py-12">
        <Link href="/#projects" className="mb-6 inline-flex items-center gap-2 font-bold text-sky hover:text-gold">
          <span className="caret caret-left" aria-hidden="true" />
          Back to projects
        </Link>

        <article className="frame">
          <div className="grid gap-6 p-2 sm:p-4 md:grid-cols-[auto_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/art/item-${project.slug}.png`} alt="" width={192} height={192} className="pixelated" />
            <div>
              <h2 className="title text-2xl">About this project</h2>
              <p className="mt-2 max-w-prose text-lg leading-normal text-zinc-100">
                {project.longDescription ?? project.blurb}
              </p>
              <h3 className="mt-6 mb-3 font-bold text-gold">Built with</h3>
              <ul className="flex flex-wrap gap-3 px-0.5">
                {project.tags.map((tag) => (
                  <li key={tag} className="chip">
                    {tag}
                  </li>
                ))}
              </ul>
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn frame frame-btn mt-7"
                >
                  <span className="caret" aria-hidden="true" />
                  View on GitHub
                </a>
              )}
            </div>
          </div>
        </article>

        <Link href={`/projects/${next.slug}`} className="frame frame-card mt-6 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/art/item-${next.slug}.png`} alt="" width={48} height={48} className="pixelated ml-1" />
          <span className="flex-1">
            <span className="block text-sm text-zinc-300">Next project</span>
            <span className="title text-xl">{next.title}</span>
          </span>
          <span className="caret mr-1 text-sky" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
