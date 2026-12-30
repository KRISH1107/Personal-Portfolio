import type { Metadata } from "next";
import Link from "next/link";
import AreaHeader from "@/components/AreaHeader";
import { education, roles, type ExperienceEntry } from "@/lib/experience";
import { projects } from "@/lib/projects";

const description = "Krish Patel's journey so far: Duke University, projects and what comes next.";

export const metadata: Metadata = {
  title: "Experience",
  description,
  alternates: { canonical: "/experience" },
  openGraph: { title: "Experience", description, url: "/experience" },
};

function Entry({ entry }: { entry: ExperienceEntry }) {
  return (
    <li className="journey-stop">
      <div className="frame frame-card px-2 py-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="title text-2xl">
            {entry.href ? (
              <a href={entry.href} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                {entry.title}
              </a>
            ) : (
              entry.title
            )}
          </h3>
          {entry.dates ? <p className="font-bold text-gold">{entry.dates}</p> : null}
        </div>
        <p className="font-bold text-sky">
          {entry.org}
          {entry.location ? <span className="font-normal text-zinc-300">, {entry.location}</span> : null}
        </p>
        <p className="mt-2 leading-normal text-zinc-100">{entry.summary}</p>
        {entry.highlights?.length ? (
          <ul className="mt-2 list-disc pl-5 text-zinc-200">
            {entry.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

export default function ExperiencePage() {
  return (
    <main>
      <AreaHeader title="Experience" place="Perkins + Rubenstein Libraries" view={{ x: 690, y: 170 }}>
        My journey so far.
      </AreaHeader>

      <div className="mx-auto w-full max-w-5xl px-5 py-14">
        {roles.length ? (
          <section className="mb-14">
            <h2 className="display mb-6 text-3xl">Roles</h2>
            <ol className="journey flex flex-col gap-6">
              {roles.map((entry) => (
                <Entry key={`${entry.org}-${entry.title}`} entry={entry} />
              ))}
            </ol>
          </section>
        ) : null}

        <section className="mb-14">
          <h2 className="display mb-6 text-3xl">Education</h2>
          <ol className="journey flex flex-col gap-6">
            {education.map((entry) => (
              <Entry key={entry.org} entry={entry} />
            ))}
          </ol>
        </section>

        <section>
          <h2 className="display mb-6 text-3xl">Things I&apos;ve built</h2>
          <ol className="journey flex flex-col gap-5">
            {projects.map((project) => (
              <li key={project.slug} className="journey-stop">
                <Link href={`/projects/${project.slug}`} className="frame frame-card flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/art/item-${project.slug}.png`} alt="" width={48} height={48} className="pixelated ml-1 shrink-0" />
                  <span className="flex-1">
                    <span className="title block text-xl">{project.title}</span>
                    <span className="block text-zinc-300">{project.tags.join(", ")}</span>
                  </span>
                  <span className="caret mr-1 text-sky" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
