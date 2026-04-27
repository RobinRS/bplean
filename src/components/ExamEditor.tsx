import { useState, useCallback } from "react";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Button } from "#/components/ui/button";

export interface ExamQuestion {
  id: string;
  text: string;
  type: "single" | "multiple";
  options: string[];
  correct: number[];
  explanation: string;
}

export interface ExamData {
  questions: ExamQuestion[];
  passingScore: number;
}

export function emptyExam(): ExamData {
  return { questions: [], passingScore: 70 };
}

export function parseExam(json: string | null | undefined): ExamData {
  if (!json) return emptyExam();
  try {
    return JSON.parse(json);
  } catch {
    return emptyExam();
  }
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

interface Props {
  value: string;
  onChange: (json: string) => void;
}

export default function ExamEditor({ value, onChange }: Props) {
  const [exam, setExam] = useState<ExamData>(() => parseExam(value));
  const [expanded, setExpanded] = useState<string | null>(
    exam.questions[0]?.id ?? null
  );

  const emit = useCallback(
    (next: ExamData) => {
      setExam(next);
      onChange(JSON.stringify(next));
    },
    [onChange]
  );

  function addQuestion() {
    const q: ExamQuestion = {
      id: uid(),
      text: "",
      type: "single",
      options: ["", ""],
      correct: [],
      explanation: "",
    };
    const next = { ...exam, questions: [...exam.questions, q] };
    emit(next);
    setExpanded(q.id);
  }

  function removeQuestion(id: string) {
    emit({ ...exam, questions: exam.questions.filter((q) => q.id !== id) });
    if (expanded === id) setExpanded(null);
  }

  function updateQuestion(id: string, patch: Partial<ExamQuestion>) {
    emit({
      ...exam,
      questions: exam.questions.map((q) =>
        q.id === id ? { ...q, ...patch } : q
      ),
    });
  }

  function addOption(qid: string) {
    const q = exam.questions.find((q) => q.id === qid)!;
    updateQuestion(qid, { options: [...q.options, ""] });
  }

  function removeOption(qid: string, idx: number) {
    const q = exam.questions.find((q) => q.id === qid)!;
    const options = q.options.filter((_, i) => i !== idx);
    const correct = q.correct
      .filter((c) => c !== idx)
      .map((c) => (c > idx ? c - 1 : c));
    updateQuestion(qid, { options, correct });
  }

  function setOption(qid: string, idx: number, text: string) {
    const q = exam.questions.find((q) => q.id === qid)!;
    const options = q.options.map((o, i) => (i === idx ? text : o));
    updateQuestion(qid, { options });
  }

  function toggleCorrect(qid: string, idx: number, qtype: "single" | "multiple") {
    const q = exam.questions.find((q) => q.id === qid)!;
    let correct: number[];
    if (qtype === "single") {
      correct = [idx];
    } else {
      correct = q.correct.includes(idx)
        ? q.correct.filter((c) => c !== idx)
        : [...q.correct, idx];
    }
    updateQuestion(qid, { correct });
  }

  return (
    <div className="flex flex-col gap-4 p-5">
      {/* Passing score */}
      <div className="flex items-center gap-3">
        <Label htmlFor="passingScore" className="shrink-0 text-sm">
          Passing score (%)
        </Label>
        <Input
          id="passingScore"
          type="number"
          min={0}
          max={100}
          className="w-24"
          value={exam.passingScore}
          onChange={(e) =>
            emit({ ...exam, passingScore: Number(e.target.value) })
          }
        />
      </div>

      {/* Questions */}
      <div className="flex flex-col gap-2">
        {exam.questions.length === 0 && (
          <p className="py-6 text-center text-sm text-[var(--sea-ink-soft)] opacity-50">
            No questions yet. Add your first question below.
          </p>
        )}

        {exam.questions.map((q, qi) => {
          const isOpen = expanded === q.id;
          return (
            <div
              key={q.id}
              className="rounded-xl border border-[var(--line)] overflow-hidden"
            >
              {/* Question header */}
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : q.id)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[rgba(79,184,178,0.04)] transition"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--lagoon)] text-[10px] font-bold text-white">
                  {qi + 1}
                </span>
                <span className="flex-1 truncate text-sm font-semibold text-[var(--sea-ink)]">
                  {q.text || <span className="opacity-40">Untitled question</span>}
                </span>
                <span className="shrink-0 text-[10px] uppercase tracking-wide text-[var(--sea-ink-soft)] opacity-60">
                  {q.type}
                </span>
                <span className="ml-1 text-xs text-[var(--sea-ink-soft)] opacity-40">
                  {isOpen ? "▲" : "▼"}
                </span>
              </button>

              {/* Question body */}
              {isOpen && (
                <div className="border-t border-[var(--line)] px-4 py-4 flex flex-col gap-4">
                  {/* Text */}
                  <div className="space-y-1.5">
                    <Label className="text-xs">Question text</Label>
                    <textarea
                      rows={2}
                      value={q.text}
                      onChange={(e) =>
                        updateQuestion(q.id, { text: e.target.value })
                      }
                      className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--sea-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
                    />
                  </div>

                  {/* Type */}
                  <div className="flex items-center gap-4">
                    <Label className="text-xs">Answer type</Label>
                    {(["single", "multiple"] as const).map((t) => (
                      <label
                        key={t}
                        className="flex items-center gap-1.5 cursor-pointer text-sm text-[var(--sea-ink-soft)]"
                      >
                        <input
                          type="radio"
                          name={`type-${q.id}`}
                          checked={q.type === t}
                          onChange={() =>
                            updateQuestion(q.id, {
                              type: t,
                              correct: [],
                            })
                          }
                        />
                        {t === "single" ? "Single choice" : "Multiple choice"}
                      </label>
                    ))}
                  </div>

                  {/* Options */}
                  <div className="space-y-2">
                    <Label className="text-xs">
                      Options — click{" "}
                      {q.type === "single" ? "the radio" : "checkboxes"} to
                      mark correct answer(s)
                    </Label>
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        {q.type === "single" ? (
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.correct.includes(oi)}
                            onChange={() => toggleCorrect(q.id, oi, "single")}
                            className="shrink-0"
                          />
                        ) : (
                          <input
                            type="checkbox"
                            checked={q.correct.includes(oi)}
                            onChange={() =>
                              toggleCorrect(q.id, oi, "multiple")
                            }
                            className="h-4 w-4 shrink-0 rounded"
                          />
                        )}
                        <Input
                          value={opt}
                          onChange={(e) => setOption(q.id, oi, e.target.value)}
                          placeholder={`Option ${oi + 1}`}
                          className="flex-1"
                        />
                        {q.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(q.id, oi)}
                            className="shrink-0 rounded-lg px-2 py-1 text-xs text-[var(--sea-ink-soft)] hover:text-red-500 transition"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addOption(q.id)}
                      className="text-xs text-[var(--lagoon-deep)] hover:underline"
                    >
                      + Add option
                    </button>
                  </div>

                  {/* Explanation */}
                  <div className="space-y-1.5">
                    <Label className="text-xs">
                      Explanation (shown after submission)
                    </Label>
                    <textarea
                      rows={2}
                      value={q.explanation}
                      onChange={(e) =>
                        updateQuestion(q.id, { explanation: e.target.value })
                      }
                      placeholder="Explain why the answer is correct…"
                      className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--sea-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
                    />
                  </div>

                  {/* Remove question */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeQuestion(q.id)}
                      className="text-xs text-red-400 hover:text-red-600 transition"
                    >
                      Remove question
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
        + Add question
      </Button>
    </div>
  );
}
