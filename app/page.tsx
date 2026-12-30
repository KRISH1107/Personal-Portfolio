import CampusHero from "@/components/CampusHero";
import AboutSection from "@/components/sections/AboutSection";
import ContactSection from "@/components/sections/ContactSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SkillsSection from "@/components/sections/SkillsSection";
import { academicYearProgress } from "@/lib/profile";

/** Keeps the XP bar current without a redeploy. */
export const revalidate = 86400;

/** One continuous scroll. Keep the order in step with `navLinks` in Navbar. */
export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <CampusHero xp={academicYearProgress(new Date())} />
      <ExperienceSection />
      <ProjectsSection />
      <SkillsSection />
      <AboutSection />
      <ContactSection />
    </main>
  );
}
