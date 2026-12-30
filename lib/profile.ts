/** Facts shown in the player HUD. Bump `level` / `year` once per academic year. */
export const profile = {
  name: "Krish Patel",
  school: "Duke University",
  major: "Computer Science + Statistics",
  majorShort: "CS + Statistics",
  /** One level per year of college. */
  level: 3,
  year: "third-year",
  quest: "Build something impactful.",
} as const;

/**
 * The XP bar is real: it is how far we are through the current academic year
 * (late August to mid May). Over the summer it stays full.
 */
export function academicYearProgress(now: Date): number {
  const startYear =
    now.getUTCMonth() >= 7 && now.getUTCDate() >= (now.getUTCMonth() === 7 ? 24 : 1)
      ? now.getUTCFullYear()
      : now.getUTCFullYear() - 1;
  const start = Date.UTC(startYear, 7, 24);
  const end = Date.UTC(startYear + 1, 4, 10);
  const pct = ((now.getTime() - start) / (end - start)) * 100;
  return Math.round(Math.min(100, Math.max(0, pct)));
}
