import { daySeries, listExercises, recentSessions } from "./store";
import type { Exercise, Profile } from "./types";
import { displayWeight, round1, todayStamp } from "./units";

export type CoachAnswer = {
  answer: string;
  mode: "model" | "log";
};

function summarize(profile: Profile, series: Awaited<ReturnType<typeof daySeries>>) {
  const logged = series.filter((day) => day.kcal > 0);
  const avg = (pick: (day: (typeof series)[number]) => number) =>
    logged.length === 0 ? 0 : logged.reduce((sum, day) => sum + pick(day), 0) / logged.length;
  const volume = series.reduce((sum, day) => sum + day.volume_kg, 0);
  const weights = series.filter((day) => day.weight_kg != null);
  const firstWeight = weights[0]?.weight_kg ?? null;
  const lastWeight = weights.at(-1)?.weight_kg ?? null;
  return {
    daysLogged: logged.length,
    avgKcal: round1(avg((day) => day.kcal)),
    avgProtein: round1(avg((day) => day.protein)),
    avgCarb: round1(avg((day) => day.carb)),
    avgFat: round1(avg((day) => day.fat)),
    volume: round1(volume),
    firstWeight,
    lastWeight,
    unit: profile.unit,
    goals: {
      kcal: profile.calorie_goal,
      protein: profile.protein_goal,
      carb: profile.carb_goal,
      fat: profile.fat_goal,
    },
  };
}

function matchExercises(question: string, exercises: Exercise[]): Exercise[] {
  const q = question.toLowerCase();
  const hits = exercises.filter(
    (exercise) =>
      q.includes(exercise.name.toLowerCase()) ||
      q.includes(exercise.muscle.toLowerCase()) ||
      q.includes(exercise.id.replaceAll("-", " ")),
  );
  return hits.slice(0, 8);
}

function logAnswer(
  question: string,
  profile: Profile,
  series: Awaited<ReturnType<typeof daySeries>>,
  sessions: Awaited<ReturnType<typeof recentSessions>>,
  exercises: Exercise[],
): string {
  const stats = summarize(profile, series);
  const q = question.toLowerCase();
  const matched = matchExercises(question, exercises);

  if (matched.length > 0 && (q.includes("muscle") || q.includes("exercise") || q.includes("work") || matched.length <= 3)) {
    return matched
      .map(
        (exercise) =>
          `${exercise.name} trains ${exercise.muscle.toLowerCase()} and uses ${exercise.equipment.toLowerCase()}. ${exercise.cue}`,
      )
      .join(" ");
  }

  if (q.includes("protein") || q.includes("calorie") || q.includes("macro") || q.includes("carb") || q.includes("fat") || q.includes("progress") || q.includes("weight")) {
    const weightLine =
      stats.firstWeight != null && stats.lastWeight != null
        ? ` Body weight moved from ${displayWeight(stats.firstWeight, profile.unit)} to ${displayWeight(stats.lastWeight, profile.unit)} ${profile.unit}.`
        : " No body-weight entries are in this window.";
    const sessionLine =
      sessions.length === 0
        ? " No workouts are logged yet."
        : ` Recent sessions: ${sessions
            .slice(0, 4)
            .map((session) => `${String(session.performed_on).slice(0, 10)} (${session.sets} sets)`)
            .join(", ")}.`;
    return `Over the last 14 days you logged food on ${stats.daysLogged} days. On those days you averaged ${stats.avgKcal} kcal, ${stats.avgProtein} g protein, ${stats.avgCarb} g carbs, and ${stats.avgFat} g fat. Your targets are ${stats.goals.kcal} kcal, ${stats.goals.protein} g protein, ${stats.goals.carb} g carbs, and ${stats.goals.fat} g fat. Training volume in that window was ${displayWeight(stats.volume, profile.unit)} ${profile.unit} of reps times load.${weightLine}${sessionLine}`;
  }

  if (q.includes("muscle") || q.includes("exercise")) {
    const muscles = [...new Set(exercises.map((exercise) => exercise.muscle))];
    return `The exercise library covers ${muscles.join(", ")}. Ask about one muscle, such as "what trains hamstrings", or one lift, such as "what does a Romanian deadlift work".`;
  }

  return `I can answer from your last 14 days of logs and from the exercise library. Ask about protein, calories, body weight, a muscle group, or a specific lift. ${stats.daysLogged === 0 ? "There are no food logs in that window yet." : `You currently average ${stats.avgProtein} g protein against a ${stats.goals.protein} g target.`}`;
}

export async function answerCoach(owner: string, profile: Profile, question: string): Promise<CoachAnswer> {
  const end = todayStamp();
  const [series, sessions, exercises] = await Promise.all([
    daySeries(owner, end, 14),
    recentSessions(owner, 6),
    listExercises(),
  ]);
  const fallback = logAnswer(question, profile, series, sessions, exercises);
  const key = process.env.OPENAI_API_KEY?.trim() ?? "";
  if (key === "") return { answer: fallback, mode: "log" };

  const stats = summarize(profile, series);
  const catalog = matchExercises(question, exercises);
  const catalogText = (catalog.length > 0 ? catalog : exercises.slice(0, 12))
    .map((exercise) => `${exercise.name} | ${exercise.muscle} | ${exercise.equipment} | ${exercise.cue}`)
    .join("\n");

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a training log assistant. Use only the supplied log summary and exercise catalog. If a number is not in the summary, say the log does not contain it. Do not invent meals, sets, or medical advice. Keep answers under 140 words. This is general training information, not diagnosis or treatment.",
        },
        {
          role: "user",
          content: `Question: ${question}\n\nLog summary:\n${JSON.stringify(stats)}\n\nRecent sessions:\n${JSON.stringify(sessions)}\n\nExercise catalog:\n${catalogText}`,
        },
      ],
    }),
  });

  if (!response.ok) return { answer: fallback, mode: "log" };
  const body = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = body.choices?.[0]?.message?.content?.trim();
  if (!text) return { answer: fallback, mode: "log" };
  return { answer: text, mode: "model" };
}
