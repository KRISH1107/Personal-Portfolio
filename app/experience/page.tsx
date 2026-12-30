import type { Metadata } from "next";
import AreaHeader from "@/components/AreaHeader";
import { education, roles, type ExperienceEntry } from "@/lib/experience";

const description = "Krish Patel's experience: software engineering roles, research and studies at Duke University.";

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
        {entry.summary ? <p className="mt-2 leading-normal text-zinc-100">{entry.summary}</p> : null}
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
      <AreaHeader title="Experience" place="Duke Chapel" view={{ x: 480, y: 52 }}>
        My journey so far.
      </AreaHeader>

      <div className="mx-auto w-full max-w-5xl px-5 py-14">
        <section className="mb-14">
          <h2 className="display mb-6 text-3xl">Roles</h2>
          <ol className="journey flex flex-col gap-6">
            {roles.map((entry) => (
              <Entry key={`${entry.org}-${entry.title}`} entry={entry} />
            ))}
          </ol>
        </section>

        <section>
          <h2 className="display mb-6 text-3xl">Education</h2>
          <ol className="journey flex flex-col gap-6">
            {education.map((entry) => (
              <Entry key={entry.org} entry={entry} />
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
