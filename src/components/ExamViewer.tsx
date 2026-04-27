import { useState } from "react";
import { markLessonComplete } from "#/server/courses";
import type { ExamQuestion } from "./ExamEditor";
import { parseExam } from "./ExamEditor";

interface Props {
  examJson: string | null | undefined;
  lessonId: string;
  isDone: boolean;
  onComplete: () => void;
}

type Phase = "answering" | "results";

export default function ExamViewer({
  examJson,
  lessonId,
  isDone,
  onComplete,
}: Props) {
  const exam = parseExam(examJson);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [phase, setPhase] = useState<Phase>(isDone ? "results" : "answering");
  const [submitting, setSubmitting] = useState(false);

  if (exam.questions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <span className="text-4xl opacity-30">📋</span>
        <p className="text-sm text-[var(--sea-ink-soft)]">
          No questions yet for this exam.
        </p>
      </div>
    );
  }

  function toggleAnswer(qid: string, idx: number, type: "single" | "multiple") {
    setAnswers((prev) => {
      const cur = prev[qid] ?? [];
      if (type === "single") return { ...prev, [qid]: [idx] };
      const next = cur.includes(idx)
        ? cur.filter((c) => c !== idx)
        : [...cur, idx];
      return { ...prev, [qid]: next };
    });
  }

  function isCorrect(q: ExamQuestion): boolean {
    const chosen = (answers[q.id] ?? []).slice().sort().join(",");
    const expected = q.correct.slice().sort().join(",");
    return chosen === expected;
  }

  async function handleSubmit() {
    setSubmitting(true);
    setPhase("results");
    const score = calcScore();
    if (score >= exam.passingScore && !isDone) {
      await markLessonComplete({ data: lessonId });
      onComplete();
    }
    setSubmitting(false);
  }

  function calcScore(): number {
    if (exam.questions.length === 0) return 0;
    const correct = exam.questions.filter(isCorrect).length;
    return Math.round((correct / exam.questions.length) * 100);
  }

  const score = calcScore();
  const passed = score >= exam.passingScore;
  const answeredAll = exam.questions.every((q) => (answers[q.id] ?? []).length > 0);

  return (
    <div className="flex flex-col gap-6 px-4 py-8 sm:px-8">
      {/* Score banner — only shown after submit */}
      {phase === "results" && (
        <div
          className={`rounded-2xl px-6 py-5 text-center ${
            passed
              ? "bg-[rgba(47,106,74,0.1)] border border-[rgba(47,106,74,0.2)]"
              : "bg-[rgba(220,38,38,0.08)] border border-[rgba(220,38,38,0.15)]"
          }`}
        >
          <p className="text-3xl font-bold" style={{ color: passed ? "var(--palm)" : "#dc2626" }}>
            {score}%
          </p>
          <p className="mt-1 text-sm font-semibold text-[var(--sea-ink)]">
            {passed ? "Passed ✓" : "Not passed"}
          </p>
          <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">
            {exam.questions.filter(isCorrect).length} / {exam.questions.length}{" "}
            correct · passing score {exam.passingScore}%
          </p>
          {!passed && (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setPhase("answering");
              }}
              className="mt-4 rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {/* Questions */}
      {exam.questions.map((q, qi) => {
        const chosen = answers[q.id] ?? [];
        const correct = isCorrect(q);

        return (
          <div key={q.id} className="flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold mt-0.5
                  ${phase === "results"
                    ? correct
                      ? "bg-[rgba(47,106,74,0.15)] text-[var(--palm)]"
                      : "bg-[rgba(220,38,38,0.12)] text-red-500"
                    : "bg-[var(--lagoon)] text-white"
                  }`}
              >
                {phase === "results" ? (correct ? "✓" : "✗") : qi + 1}
              </span>
              <p className="flex-1 text-sm font-semibold text-[var(--sea-ink)] leading-snug">
                {q.text}
                {q.type === "multiple" && (
                  <span className="ml-2 text-[10px] font-normal text-[var(--sea-ink-soft)] opacity-60">
                    (select all that apply)
                  </span>
                )}
              </p>
            </div>

            <div className="ml-9 flex flex-col gap-2">
              {q.options.map((opt, oi) => {
                const selected = chosen.includes(oi);
                const isRight = q.correct.includes(oi);
                let optStyle =
                  "border-[var(--line)] text-[var(--sea-ink-soft)]";
                if (phase === "results") {
                  if (isRight)
                    optStyle =
                      "border-[rgba(47,106,74,0.35)] bg-[rgba(47,106,74,0.07)] text-[var(--sea-ink)]";
                  else if (selected && !isRight)
                    optStyle =
                      "border-[rgba(220,38,38,0.3)] bg-[rgba(220,38,38,0.06)] text-[var(--sea-ink)]";
                } else if (selected) {
                  optStyle =
                    "border-[var(--lagoon)] bg-[rgba(79,184,178,0.08)] text-[var(--sea-ink)]";
                }

                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={phase === "results"}
                    onClick={() => toggleAnswer(q.id, oi, q.type)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-2.5 text-sm text-left transition ${optStyle}
                      ${phase === "answering" ? "hover:border-[var(--lagoon)] hover:bg-[rgba(79,184,178,0.05)]" : ""}
                      disabled:cursor-default`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] font-bold
                        ${selected ? "border-[var(--lagoon)] bg-[var(--lagoon)] text-white" : "border-[var(--line)]"}`}
                    >
                      {selected ? "✓" : ""}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Explanation after results */}
            {phase === "results" && q.explanation && (
              <div className="ml-9 rounded-xl bg-[rgba(79,184,178,0.07)] px-4 py-3">
                <p className="text-xs font-semibold text-[var(--lagoon-deep)] mb-1">
                  Explanation
                </p>
                <p className="text-sm text-[var(--sea-ink-soft)]">
                  {q.explanation}
                </p>
              </div>
            )}
          </div>
        );
      })}

      {/* Submit button */}
      {phase === "answering" && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            disabled={!answeredAll || submitting}
            onClick={handleSubmit}
            className="rounded-xl bg-[var(--brand-btn)] px-8 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-40 disabled:translate-y-0"
          >
            {submitting ? "Submitting…" : "Submit answers"}
          </button>
        </div>
      )}
    </div>
  );
}
