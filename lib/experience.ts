export type ExperienceEntry = {
  /** e.g. "Software Engineering Intern" */
  title: string;
  /** e.g. company, lab or school */
  org: string;
  /** e.g. "May – Aug 2025" */
  dates?: string;
  location?: string;
  summary?: string;
  highlights?: string[];
  href?: string;
};

/**
 * Jobs, internships and research, newest first. Mirrors the résumé.
 * `summary` and `highlights` are optional: an entry without them shows just
 * the title, organization and dates.
 */
export const roles: ExperienceEntry[] = [
  {
    title: "Founding Software Engineer",
    org: "Scene App",
    dates: "Aug 2026 – Present",
    // highlights: still to be written on the résumé
  },
  {
    title: "Software Engineering Lead",
    org: "Verlo AI",
    dates: "Jan 2026 – Present",
    highlights: [
      "Recovered $5K+ in monthly revenue by architecting and deploying an end-to-end, production-grade AI voice automation system across several small and medium clients using Retell AI",
      "Reduced call latency from 2s to 700ms via Redis caching and webhook concurrency optimization",
      "Engineered full-stack observability into the platform by implementing an S3-backed analytics pipeline, enabling real-time latency monitoring and system health tracking",
    ],
  },
  {
    title: "Software Engineer Intern",
    org: "Medirite Corporation",
    dates: "May – Aug 2025",
    highlights: [
      "Reduced manual claims processing time by 40% by building automated tracking and reporting workflows",
      "Processed 3K+ insurance records per month by building automated ingestion and cleaning pipelines in Pandas",
      "Developed an interactive analytics dashboard in Streamlit to visualize critical insurance KPIs, eliminating manual data tracking gaps for leadership teams",
    ],
  },
  {
    title: "Software Engineer, Founder & President",
    org: "EduBraille",
    dates: "Sep 2024 – Aug 2025",
    highlights: [
      "Improved Braille literacy accessibility for 100+ students by developing a cross-platform Flutter application deployed across 19 institutions",
      "Engineered a Braille recognition pipeline using custom dot-pattern parsing, achieving high-accuracy character translation across standard Braille inputs",
      "Led 10+ user feedback iterations with accessibility stakeholders, driving feature improvements and increasing usability across target users",
    ],
  },
  {
    title: "HUSSRP Student Researcher",
    org: "Hofstra University",
    dates: "Jul – Aug 2024",
    highlights: [
      "Collected and curated 900+ environmental data points across 6 locations over 50 days (air quality, sound, radiation)",
      "Designed automated data cleaning and regression scripts in Matplotlib, reducing time-to-insight on 50-day multi-variate climate datasets",
    ],
  },
];

export const education: ExperienceEntry[] = [
  {
    title: "BS in Computer Science",
    org: "Duke University",
    dates: "Aug 2024 – May 2028",
    location: "Durham, NC",
    summary: "Activities: Duke Applied AI/ML Club, Sports Analytics Club, Duke Catalyst, HackDuke",
  },
];
