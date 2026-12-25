"use client";

import { useState } from "react";
import { Card } from "./AppShell";

const prompts = [
  "How is my protein looking this week?",
  "What exercises train hamstrings?",
  "What does a Romanian deadlift work?",
  "Summarize my training and body weight.",
];

export function CoachForm({ modelReady }: { modelReady: boolean }) {
  const [question, setQuestion] = useState(prompts[0]);
  const [answer, setAnswer] = useState("");
  const [mode, setMode] = useState<"model" | "log" | "">("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/coach", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const body = await response.json();
    setPending(false);
    if (!response.ok) {
      setError(body.error ?? "The coach could not answer.");
      return;
    }
    setAnswer(body.answer);
    setMode(body.mode);
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold">Coach</h2>
      <p className="mt-1 text-sm text-muted">
        {modelReady
          ? "Answers use your last 14 days of logs and the exercise library."
          : "The language model is off until an OpenAI key is set. Answers still come from your logs and the exercise library."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => setQuestion(prompt)}
            className="rounded-full border border-line px-3 py-1 text-xs"
          >
            {prompt}
          </button>
        ))}
      </div>
      <form onSubmit={ask} className="mt-4 grid gap-3">
        <textarea
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          rows={3}
          className="rounded-xl border border-line bg-paper px-3 py-2"
        />
        <button
          type="submit"
          disabled={pending}
          className="w-fit rounded-full bg-accent px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {pending ? "Checking the log…" : "Ask"}
        </button>
      </form>
      {error ? <p className="mt-3 text-sm text-warn">{error}</p> : null}
      {answer ? (
        <div className="mt-4 rounded-xl bg-paper p-3 text-sm leading-6">
          <p>{answer}</p>
          <p className="mt-2 text-xs text-muted">
            {mode === "model" ? "Answered with the language model." : "Answered from the log and exercise library."}
          </p>
        </div>
      ) : null}
    </Card>
  );
}
