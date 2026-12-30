import AboutHeadshot from "@/components/AboutHeadshot";
import AreaHeader from "@/components/AreaHeader";
import HobbyCard from "@/components/HobbyCard";
import SectionLink from "@/components/SectionLink";
import { hobbies } from "@/lib/hobbies";
import { profile } from "@/lib/profile";

export default function AboutSection() {
  /**
   * Remote headshot (must be allowlisted in `next.config.ts` under `images.remotePatterns`).
   *
   * Tradeoff: simpler than shipping a binary in git, but depends on a third-party host staying up.
   */
  const headshotRemoteSrc =
    "https://gcdnb.pbrd.co/images/JCzVDyziQT-_.png";
  const headshotFallbackSrc = "/headshot.jpg";

  return (
    <section id="about" className="world-section" aria-labelledby="about-title">
      <AreaHeader id="about-title" title="About Me" place="Krish" view={{ x: 418, y: 248 }} krish>
        A bit about who I am and what I like building.
      </AreaHeader>

      <div className="mx-auto w-full max-w-5xl px-5 py-14">
        <section className="frame">
          <div className="flex flex-col gap-6 p-2 sm:flex-row sm:p-4">
            <AboutHeadshot
              remoteSrc={headshotRemoteSrc}
              fallbackSrc={headshotFallbackSrc}
              alt="Krish Patel"
            />
            <div className="flex flex-col gap-4 text-lg leading-normal text-zinc-100">
              <p>
                Hi, I&apos;m Krish. I&apos;m a {profile.year} student at {profile.school} studying{" "}
                {profile.major}. I enjoy playing basketball, hanging out with friends, and
                traveling to new places.
              </p>
              <p>
                I like building projects that start small, grow in unexpected directions, and
                teach me at least one thing I didn&apos;t know going in. This site is a small
                example: I picked up Next.js while building it.
              </p>
              <div className="flex flex-wrap gap-3">
                <SectionLink href="/#skills" className="btn frame frame-btn">
                  <span className="caret" aria-hidden="true" />
                  What I work with
                </SectionLink>
                <SectionLink href="/#contact" className="btn frame frame-card">
                  Get in touch
                </SectionLink>
              </div>
            </div>
          </div>
        </section>

        <h3 className="display mt-14 mb-6 text-3xl">Side quests</h3>
        <div className="grid gap-5">
          {hobbies.map((hobby) => (
            <HobbyCard key={hobby.slug} hobby={hobby} />
          ))}
        </div>
      </div>
    </section>
  );
}
