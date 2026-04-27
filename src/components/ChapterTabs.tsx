import { useState, useRef, useEffect } from "react";
import MdxRenderer from "./MdxRenderer";
import { Suspense, lazy } from "react";

const CourseEditor = lazy(() => import("./CourseEditor"));

export type TabKey = "process" | "explanation" | "practice" | "implementation" | "testing" | "hints";

interface TabMeta {
  key: TabKey;
  label: string;
  icon: string;
  description: string;
}

const ALL_TABS: TabMeta[] = [
  { key: "process",        label: "Process",        icon: "🌍", description: "Real-world SAP scenario" },
  { key: "explanation",    label: "Explanation",    icon: "📖", description: "Concepts & theory" },
  { key: "practice",       label: "Practice",       icon: "💻", description: "Code it & verify" },
  { key: "implementation", label: "Implementation", icon: "💻", description: "Code it yourself" },
  { key: "testing",        label: "Testing",        icon: "🧪", description: "Verify your solution" },
  { key: "hints",          label: "Hints",          icon: "💡", description: "Tips & gotchas" },
];

interface Props {
  processMdx?: string | null;
  explanationMdx?: string | null;
  implementationMdx?: string | null;
  testingMdx?: string | null;
  hintsMdx?: string | null;
  contentMdx?: string | null;
  isInteractive?: boolean;
  hasSeparateTesting?: boolean;
  initialTab?: TabKey;
}

export default function ChapterTabs({
  processMdx,
  explanationMdx,
  implementationMdx,
  testingMdx,
  hintsMdx,
  contentMdx,
  isInteractive,
  hasSeparateTesting = false,
  initialTab,
}: Props) {
  const visibleKeys: TabKey[] = hasSeparateTesting
    ? ["process", "explanation", "implementation", "testing", "hints"]
    : ["process", "explanation", "practice", "hints"];

  const tabs = ALL_TABS.filter((t) => visibleKeys.includes(t.key));

  const defaultTab = initialTab ?? (visibleKeys[0] as TabKey);
  const [activeTab, setActiveTab] = useState<TabKey>(defaultTab);
  const [hintsRevealed, setHintsRevealed] = useState(false);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const activeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeButtonRef.current?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [activeTab]);

  const contentMap: Partial<Record<TabKey, string | null | undefined>> = {
    process: processMdx,
    explanation: explanationMdx ?? contentMdx,
    practice: implementationMdx ?? testingMdx,
    implementation: implementationMdx,
    testing: testingMdx,
    hints: hintsMdx,
  };

  const activeTabMeta = ALL_TABS.find((t) => t.key === activeTab)!;

  return (
    <div className="flex flex-col gap-0">
      {/* Tab bar */}
      <div
        ref={tabBarRef}
        className="sticky top-0 z-10 flex overflow-x-auto scrollbar-none border-b border-[var(--line)] bg-[var(--header-bg)] pb-0 backdrop-blur-sm"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const hasContent = !!contentMap[tab.key];

          return (
            <button
              key={tab.key}
              ref={isActive ? activeButtonRef : undefined}
              onClick={() => setActiveTab(tab.key)}
              className={`group flex shrink-0 flex-col items-start gap-0 border-b-2 px-4 pb-2.5 pt-2.5 transition-colors
                ${isActive
                  ? "border-[var(--lagoon-deep)] text-[var(--lagoon-deep)]"
                  : hasContent
                  ? "border-transparent text-[var(--sea-ink-soft)] hover:border-[var(--line)] hover:text-[var(--sea-ink)]"
                  : "border-transparent text-[var(--sea-ink-soft)] opacity-40 cursor-default"
                }`}
              disabled={!hasContent && tab.key !== "practice" && tab.key !== "implementation"}
              aria-selected={isActive}
              role="tab"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-base leading-none">{tab.icon}</span>
                <span className="whitespace-nowrap text-xs font-semibold">{tab.label}</span>
                {!hasContent && (
                  <span className="hidden text-[9px] opacity-60 group-hover:inline">soon</span>
                )}
              </div>
              <span className={`mt-0.5 whitespace-nowrap text-[10px] leading-tight hidden sm:block
                ${isActive ? "text-[var(--lagoon-deep)] opacity-70" : "text-[var(--sea-ink-soft)] opacity-60"}`}>
                {tab.description}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content — implementation tab is full-width (no outer padding) */}
      {activeTab === "implementation" ? (
        <ImplementationPanel content={implementationMdx} isInteractive={isInteractive} />
      ) : (
        <div className="px-4 py-6 sm:px-8 sm:py-8">
          {activeTab === "hints" ? (
            <HintsPanel content={hintsMdx} revealed={hintsRevealed} onReveal={() => setHintsRevealed(true)} />
          ) : activeTab === "practice" ? (
            <PracticePanel
              implementationMdx={implementationMdx}
              testingMdx={testingMdx}
              isInteractive={isInteractive}
            />
          ) : contentMap[activeTab] ? (
            <MdxRenderer content={contentMap[activeTab]!} />
          ) : (
            <EmptyState tab={activeTabMeta.label} />
          )}
        </div>
      )}
    </div>
  );
}

function PracticePanel({
  implementationMdx,
  testingMdx,
  isInteractive,
}: {
  implementationMdx?: string | null;
  testingMdx?: string | null;
  isInteractive?: boolean;
}) {
  if (!implementationMdx && !testingMdx && !isInteractive) {
    return <EmptyState tab="Practice" />;
  }

  return (
    <div className="flex flex-col">
      {implementationMdx && (
        <div className="px-4 pb-0 pt-6 sm:px-8 sm:pt-8">
          <MdxRenderer content={implementationMdx} />
        </div>
      )}

      {isInteractive && (
        <Suspense
          fallback={
            <div className="flex items-center justify-center border-t border-[var(--line)] py-16 text-sm text-[var(--sea-ink-soft)]">
              Loading editor…
            </div>
          }
        >
          <CourseEditor showHtmlPreview />
        </Suspense>
      )}

      {testingMdx && (
        <div className="px-4 py-6 sm:px-8 sm:py-8">
          <div className="mb-4 flex items-center gap-2">
            <span className="text-base">🧪</span>
            <p className="text-sm font-semibold text-[var(--sea-ink)]">Verify your solution</p>
          </div>
          <MdxRenderer content={testingMdx} />
        </div>
      )}
    </div>
  );
}

function HintsPanel({
  content,
  revealed,
  onReveal,
}: {
  content?: string | null;
  revealed: boolean;
  onReveal: () => void;
}) {
  if (!content) return <EmptyState tab="Hints" />;

  if (!revealed) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <span className="text-4xl">💡</span>
        <p className="max-w-xs text-sm text-[var(--sea-ink-soft)]">
          Try solving the implementation on your own first. Hints are here when you need them.
        </p>
        <button
          onClick={onReveal}
          className="rounded-xl border border-[var(--lagoon-deep)] px-5 py-2 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:bg-[rgba(50,143,151,0.08)]"
        >
          Show hints
        </button>
      </div>
    );
  }

  return <MdxRenderer content={content} />;
}

function ImplementationPanel({
  content,
  isInteractive,
}: {
  content?: string | null;
  isInteractive?: boolean;
}) {
  if (!content && !isInteractive) {
    return (
      <div className="px-4 py-6 sm:px-8 sm:py-8">
        <EmptyState tab="Implementation" />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {content && (
        <div className="px-4 py-6 sm:px-8 sm:py-8">
          <MdxRenderer content={content} />
        </div>
      )}

      {isInteractive && (
        <Suspense
          fallback={
            <div className="flex items-center justify-center border-t border-[var(--line)] py-16 text-sm text-[var(--sea-ink-soft)]">
              Loading editor…
            </div>
          }
        >
          <CourseEditor showHtmlPreview />
        </Suspense>
      )}
    </div>
  );
}

function EmptyState({ tab }: { tab: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <span className="text-3xl opacity-30">📝</span>
      <p className="text-sm text-[var(--sea-ink-soft)]">{tab} content coming soon.</p>
    </div>
  );
}
