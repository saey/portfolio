import type { ReactNode } from "react";
import { STAGE } from "../../_components/stage";
import { ReuseLoop } from "./ReuseLoop";

/*
 * Section 07 diagrams: Figma-as-SOT today vs. a proposed code-as-SOT workflow.
 * Built in HTML so text stays live and reads in order for screen readers; connectors are
 * decorative (aria-hidden). Flows run left to right from `xl`, where the column is wide
 * enough, and stack top to bottom below it.
 */

/* ---------- Shared visual language ---------- */

type Tone = "neutral" | "sot" | "ai" | "qa";

const BOX: Record<Tone, string> = {
  neutral: "border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950",
  sot: "border-indigo-600 bg-zinc-50 ring-1 ring-inset ring-indigo-600 dark:border-indigo-400 dark:bg-zinc-950 dark:ring-indigo-400",
  ai: "border-indigo-200 bg-indigo-50 dark:border-indigo-900 dark:bg-indigo-950/40",
  qa: "border-transparent bg-[#A8574B] text-white dark:bg-[#8F463B]",
};

/** Muted terracotta for design QA effort; white text on it passes AA. */
const QA_TEXT = "text-[#A8574B] dark:text-[#E29A8E]";
const ACCENT = "text-indigo-700 dark:text-indigo-300";
const LINE = "bg-zinc-300 dark:bg-zinc-700";

/** Uniform height for the main steps of a horizontal row, as in a single swimlane. */
const STEP_H = "xl:min-h-36";

/** Shared column grid so the current and proposed rows line up from `xl`. */
const ROW =
  "flex flex-col xl:grid xl:items-center xl:grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)_28px_minmax(0,1.05fr)_28px_minmax(0,1.6fr)_28px_minmax(0,0.75fr)_28px_minmax(0,1.05fr)]";

function Box({
  tone = "neutral",
  title,
  sub,
  className = "",
  children,
}: {
  tone?: Tone;
  title: ReactNode;
  /** A list renders one item per line. */
  sub?: ReactNode | string[];
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`flex h-full flex-col items-center justify-center rounded-lg border px-3 py-4 text-center xl:px-2 ${BOX[tone]} ${className}`}>
      <p className={`text-[15px] font-semibold leading-snug ${tone === "qa" ? "" : "text-neutral-900 dark:text-white"}`}>{title}</p>
      {sub && (
        <p
          className={`mt-1 text-[13px] leading-5 ${
            tone === "sot" || tone === "ai" ? ACCENT : tone === "qa" ? "text-white/90" : "text-zinc-600 dark:text-zinc-400"
          }`}
        >
          {Array.isArray(sub)
            ? sub.map((item, i) => (
                <span key={item} className="block">
                  {item}
                  {i < sub.length - 1 && <span className="sr-only">, </span>}
                </span>
              ))
            : sub}
        </p>
      )}
      {children}
    </div>
  );
}

/**
 * Open, stroked arrowhead (pointing down) to match the line arrows used elsewhere on the page.
 * Its short stem continues the connector line into the tip.
 */
function ArrowHead({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 8"
      className={`h-2 w-3 shrink-0 overflow-visible ${className}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 -2V7" strokeWidth={1} className="stroke-zinc-300 dark:stroke-zinc-700" />
      <path d="M2 3L6 7 10 3" strokeWidth={1.5} className="stroke-zinc-400 dark:stroke-zinc-500" />
    </svg>
  );
}

/** Connector between steps: points down when stacked, right from `xl`. */
function FlowArrow({ head = true, className = "flex" }: { head?: boolean; className?: string }) {
  return (
    <div aria-hidden className={`h-7 flex-col items-center self-center xl:h-auto xl:w-full xl:flex-row ${className}`}>
      <span className={`w-px flex-1 xl:h-px xl:w-auto ${LINE}`} />
      {head && <ArrowHead className="xl:-rotate-90" />}
    </div>
  );
}

/** Vertical-layout split/merge into two side-by-side lanes (from `sm`; a plain arrow below). */
function StackedBranch({ dir }: { dir: "split" | "merge" }) {
  const inset = "calc(25% - 3px)"; // lane centers in a 2-column gap-3 grid
  const split = dir === "split";
  return (
    <div className="xl:hidden">
      <div aria-hidden className="relative hidden h-9 sm:block">
        <span className={`absolute left-1/2 h-1/2 w-px ${LINE} ${split ? "top-0" : "bottom-0"}`} />
        <span className={`absolute top-1/2 h-px ${LINE}`} style={{ left: inset, right: inset }} />
        {[inset, `calc(75% + 3px)`].map((left) => (
          <span key={left} className={`absolute h-1/2 w-px ${LINE} ${split ? "bottom-0" : "top-0"}`} style={{ left }} />
        ))}
        {(split ? [inset, "calc(75% + 3px)"] : ["50%"]).map((left) => (
          <span key={left} className="absolute bottom-0 flex -translate-x-[6px]" style={{ left }}>
            <ArrowHead />
          </span>
        ))}
      </div>
      <FlowArrow className="flex sm:hidden" />
    </div>
  );
}

/**
 * Backend and frontend run in parallel: side by side when stacked, one above the other
 * from `xl`, with brackets that split from the left and merge on the right.
 */
function Lanes({ children }: { children: ReactNode }) {
  const c1 = "calc(25% - 3px)"; // row centers in a 2-row gap-3 grid
  return (
    <div className="relative">
      <p className="mb-2 text-center text-[11px] font-medium uppercase tracking-[0.15em] text-zinc-500 xl:absolute xl:inset-x-0 xl:-top-6 xl:mb-0 dark:text-zinc-400">
        Engineering<span className="xl:hidden"> · in parallel</span>
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 xl:grid-rows-2 xl:px-3.5">{children}</ul>
      <div aria-hidden className="hidden xl:block">
        {/* Split */}
        <span className={`absolute left-0 w-px ${LINE}`} style={{ top: c1, bottom: c1 }} />
        {[c1, "calc(75% + 3px)"].map((top) => (
          <span key={top} className="absolute left-0 flex w-3.5 -translate-y-1/2 items-center" style={{ top }}>
            <span className={`h-px flex-1 ${LINE}`} />
            <ArrowHead className="-rotate-90" />
          </span>
        ))}
        {/* Merge */}
        <span className={`absolute right-0 w-px ${LINE}`} style={{ top: c1, bottom: c1 }} />
        {[c1, "calc(75% + 3px)"].map((top) => (
          <span key={top} className={`absolute right-0 h-px w-3.5 ${LINE}`} style={{ top }} />
        ))}
      </div>
    </div>
  );
}

function Lane({ title, sub, children }: { title: string; sub: string | string[]; children?: ReactNode }) {
  return (
    <li className="min-w-0">
      <Box title={title} sub={sub} className="py-3">
        {children}
      </Box>
    </li>
  );
}

/** Design QA box with its annotation; the annotation hangs below the box from `xl`. */
function DesignQa({ size, note }: { size: "high" | "reduced"; note: string }) {
  const high = size === "high";
  return (
    <div className="relative">
      <Box
        tone="qa"
        title={<span className={high ? "text-lg sm:text-xl" : ""}>Design QA</span>}
        sub={high ? <>UAT<br />High effort</> : "UAT"}
        className={high ? "min-h-36 xl:min-h-48" : "py-3 xl:min-h-16"}
      />
      <p className={`mt-2 text-right text-[13px] font-medium ${QA_TEXT} xl:absolute xl:right-0 xl:top-full xl:whitespace-nowrap`}>{note}</p>
    </div>
  );
}

function FlowHeading({ children }: { children: ReactNode }) {
  return <h4 className="mb-8 text-lg font-semibold tracking-[-0.01em] text-neutral-900 sm:text-xl dark:text-white">{children}</h4>;
}

/* ---------- 1–2. Current vs. proposed ---------- */

const REUSE_LABEL = "Reuse existing production components";

export function WorkflowComparison() {
  return (
    <figure>
      <div className={STAGE}>
        {/* Current */}
        <section aria-label="Current workflow">
          <FlowHeading>Current: Figma as SOT</FlowHeading>
          <div className={`${ROW} xl:pb-8 xl:pt-6`}>
            <div>
              <Box tone="sot" title="Figma" sub="Source of Truth" className={STEP_H}>
                <p className="mt-1 text-[13px] leading-5 text-zinc-600 dark:text-zinc-400">
                  {["Ideation", "Exploration", "Approval"].map((item) => (
                    <span key={item} className="block">{item}</span>
                  ))}
                </p>
              </Box>
            </div>
            <FlowArrow />
            <div>
              <Box title="Design Deliverables" sub={["Variants", "Authoring", "Edge cases"]} className={STEP_H} />
            </div>
            <FlowArrow />
            <div>
              <Box tone="ai" title="MCP to Code" sub="AI-assisted" className={STEP_H} />
            </div>
            <FlowArrow head={false} className="hidden xl:flex" />
            <div>
              <StackedBranch dir="split" />
              <Lanes>
                <Lane title="Backend" sub="Authoring experience" />
                <Lane title="Frontend" sub="Adjust code against Figma">
                  <span className="mt-2 rounded-md border border-indigo-200 bg-white px-2.5 py-1 text-[13px] font-medium text-neutral-900 dark:border-indigo-900 dark:bg-zinc-900 dark:text-white">
                    Code Repo
                  </span>
                </Lane>
              </Lanes>
              <StackedBranch dir="merge" />
            </div>
            <FlowArrow className="hidden xl:flex" />
            <div>
              <Box title="Dev QA" className={STEP_H} />
            </div>
            <FlowArrow />
            <div>
              <DesignQa size="high" note="Downstream QA & rework" />
            </div>
          </div>
        </section>

        <hr className="my-10 border-zinc-200 xl:my-12 dark:border-zinc-800" />

        {/* Proposed */}
        <section aria-label="Proposed workflow">
          <FlowHeading>Proposed: Code as SOT</FlowHeading>
          <ReuseLoop label={REUSE_LABEL} className={`${ROW} pr-7 xl:pb-20 xl:pr-0 xl:pt-6`}>
            <div>
              <Box title="Figma" sub={["Ideation", "Exploration", "Approval"]} className={STEP_H} />
            </div>
            <FlowArrow />
            <div className="xl:col-span-3">
              <div className={`rounded-lg border px-4 py-4 text-center ${BOX.ai}`}>
                <p className={`text-base font-semibold sm:text-[17px] ${ACCENT}`}>AI-assisted Design PR</p>
                <p className="mt-1 text-[13px] leading-5 text-zinc-600 dark:text-zinc-400">Variants · Authoring · Edge cases</p>
                <div className="mt-3 grid items-center gap-1 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-2">
                  <span
                    data-reuse="to"
                    className="rounded-md border border-indigo-200 bg-white px-2 py-2 text-[14px] text-indigo-800 dark:border-indigo-900 dark:bg-zinc-900 dark:text-indigo-200"
                  >
                    Code Branch
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span aria-hidden className="xl:hidden">↓ </span>
                    <span className="xl:sr-only">renders</span>
                    <span aria-hidden className="hidden xl:inline">→</span>
                  </span>
                  <span className="rounded-md border border-pink-100 bg-pink-50 px-2 py-2 text-[14px] text-pink-900 dark:border-pink-950 dark:bg-pink-950/40 dark:text-pink-200">
                    Storybook
                  </span>
                </div>
                <p className={`mt-3 text-[11px] font-medium leading-4 ${ACCENT} xl:sr-only`}>
                  ↩ Code Branch: {REUSE_LABEL.toLowerCase()} from the Code Repo · SOT
                </p>
              </div>
            </div>
            <FlowArrow head={false} className="hidden xl:flex" />
            <div>
              <StackedBranch dir="split" />
              <Lanes>
                <Lane title="Backend" sub="Authoring experience" />
                <Lane title="Frontend" sub={["Architecture", "Code Review", "Approve & Merge"]}>
                  <span
                    data-reuse="from"
                    className="mt-2 whitespace-nowrap rounded-md bg-indigo-700 px-3 py-1.5 text-[13px] font-medium text-white dark:bg-indigo-600"
                  >
                    Code Repo · SOT
                  </span>
                </Lane>
              </Lanes>
              <StackedBranch dir="merge" />
            </div>
            <FlowArrow className="hidden xl:flex" />
            <div>
              <Box title="Dev QA" className={STEP_H} />
            </div>
            <FlowArrow />
            <div>
              <DesignQa size="reduced" note="Reduced effort*" />
            </div>
          </ReuseLoop>
          <p className="mt-6 text-right text-xs text-zinc-500 xl:mt-0 dark:text-zinc-400">*Expected outcome, not a measured reduction</p>
        </section>
      </div>

      <details className="group mt-4">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded text-sm font-medium text-indigo-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:text-indigo-400 [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="transition-transform group-open:rotate-90">›</span>
          Step details
        </summary>
        <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-16">
          <StepDetails title="Current" steps={CURRENT_STEPS} />
          <StepDetails title="Proposed" steps={PROPOSED_STEPS} />
        </div>
      </details>
    </figure>
  );
}

type StepDetail = [string, string];

const CURRENT_STEPS: StepDetail[] = [
  ["Figma — Source of Truth", "Ideation, Exploration, Approval"],
  ["Figma: Create Deliverables", "Variant Examples, Authoring, Edge Cases"],
  ["MCP-assisted Code Generation", "AI-assisted"],
  ["Backend", "Create Authoring Experience"],
  ["Frontend", "Review and Adjust Generated Code against Figma → Code Repository"],
  ["Dev QA", ""],
  ["Design QA during UAT", "Comparing the build with Figma, identifying differences, fixing and re-checking"],
];

const PROPOSED_STEPS: StepDetail[] = [
  ["Figma", "Ideation, Exploration, Approval"],
  ["AI-assisted Design Pull Request", "Create Implementation and Pull Request: Variant Examples, Authoring, Edge Cases → Code Repository (Branch / PR) → Storybook (Visual Preview of the Code)"],
  ["Backend", "Create Authoring Experience"],
  ["Frontend: Review & Merge", "Review Architecture, Review and Adjust Code, Approve Pull Request, Merge → Code Repository (Source of Truth)"],
  ["Dev QA", ""],
  ["Design QA during UAT", "Still required; expected to need less effort and rework"],
];

function StepDetails({ title, steps }: { title: string; steps: StepDetail[] }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-indigo-700 dark:text-indigo-400">{title}</p>
      <ol className="mt-4 space-y-3">
        {steps.map(([term, desc], i) => (
          <li key={term} className="flex gap-3 text-sm leading-6">
            <span aria-hidden className="mt-0.5 font-mono text-[11px] text-zinc-400">{i + 1}</span>
            <span>
              <span className="font-semibold text-neutral-900 dark:text-white">{term}</span>
              {desc && <span className="text-zinc-600 dark:text-zinc-400"> — {desc}</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- 3. Design Pull Request, zoomed in ---------- */

/** Shared columns from `md`: Figma and the first output share column 1, so arrows drop straight down. */
const ZOOM_GRID = "md:grid md:grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)_40px_minmax(0,1fr)]";

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-1.5 text-[13px] leading-5 text-zinc-700 dark:text-zinc-300">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-indigo-600" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Straight-down arrow placed in a `ZOOM_GRID` cell. */
function DropArrow({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex h-9 flex-col items-center ${className}`}>
      <span className={`w-px flex-1 ${LINE}`} />
      <ArrowHead />
    </div>
  );
}

/** Between outputs: down when stacked, right from `md`. */
function OutputArrow() {
  return (
    <div aria-hidden className="flex h-7 flex-col items-center self-center md:h-auto md:w-full md:flex-row">
      <span className={`w-px flex-1 md:h-px md:w-auto ${LINE}`} />
      <ArrowHead className="md:-rotate-90" />
    </div>
  );
}

const PR_OUTPUTS = ["Design Pull Request", "Storybook Preview", "Engineering Review"];

export function DesignPrDetail() {
  return (
    <figure className={STAGE}>
      <FlowHeading>Zoom-in: AI-assisted Design PR</FlowHeading>

      {/* Inputs */}
      <div className={`grid gap-4 md:gap-0 ${ZOOM_GRID}`}>
        <div className={`rounded-lg border p-4 md:col-start-1 ${BOX.neutral}`}>
          <p className="text-[15px] font-semibold text-neutral-900 dark:text-white">Figma Core Library</p>
          <Bullets items={["Visual design intent", "Variables", "Component properties"]} />
        </div>
        <div className="rounded-lg border border-indigo-300 bg-zinc-50 p-4 md:col-span-3 md:col-start-3 dark:border-indigo-800 dark:bg-zinc-950">
          <p className="text-[15px] font-semibold text-neutral-900 dark:text-white">
            Production Code Repository <span className={ACCENT}>· SOT</span>
          </p>
          <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
            <Bullets items={["Existing components", "Design tokens", "Implementation patterns", "Storybook"]} />
            <div className="rounded-lg border border-dashed border-indigo-400 bg-indigo-50 px-4 py-3 lg:mt-3 dark:border-indigo-500 dark:bg-indigo-950/40">
              <p className={`text-[11px] font-medium uppercase tracking-[0.15em] ${ACCENT}`}>Supporting knowledge layer</p>
              <p className={`mt-1 font-mono text-[15px] font-semibold ${ACCENT}`}>DESIGN.md</p>
              <ul className="mt-2 space-y-0.5 text-[13px] leading-5 text-zinc-700 dark:text-zinc-300">
                <li>Design intent &amp; usage rules</li>
                <li>Constraints &amp; conventions</li>
                <li>Accessibility requirements</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Inputs → AI: one arrow per input from `md`, a single arrow when stacked */}
      <div className={ZOOM_GRID}>
        <DropArrow className="md:col-start-1" />
        <DropArrow className="hidden md:col-span-3 md:col-start-3 md:flex" />
      </div>

      <div className={`rounded-lg border px-4 py-4 text-center ${BOX.ai}`}>
        <p className={`text-base font-semibold sm:text-[17px] ${ACCENT}`}>AI-assisted Implementation</p>
        <p className="mt-1 text-[13px] leading-5 text-zinc-600 dark:text-zinc-400">Reuse existing production components</p>
      </div>

      {/* AI → Design Pull Request */}
      <div className={ZOOM_GRID}>
        <DropArrow className="md:col-start-1" />
      </div>

      <ol className={`flex flex-col ${ZOOM_GRID} md:items-stretch`} aria-label="Output">
        {PR_OUTPUTS.map((title, i) => (
          <li key={title} className="contents">
            {i > 0 && <OutputArrow />}
            <Box title={title} className="py-3" />
          </li>
        ))}
      </ol>
    </figure>
  );
}

/* ---------- 4. Proof of concept ---------- */

/** Lucide `FlaskConical` (ISC), inlined so no icon library is needed. */
function FlaskConical({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
      <path d="M6.453 15h11.094" />
      <path d="M8.5 2h7" />
    </svg>
  );
}

export type PocSample = { title: string; description: string; href?: string };

/** Add real PoC samples or demos here once they exist; "Coming soon" disappears automatically. */
const POC_SAMPLES: PocSample[] = [];

export function ProofOfConcept() {
  if (POC_SAMPLES.length === 0) {
    return (
      <p className="group mt-6 inline-flex items-center gap-2 text-base font-medium text-indigo-700 dark:text-indigo-400">
        {/* A small tilt on hover, like swirling the flask. */}
        <FlaskConical className="h-[22px] w-[22px] shrink-0 origin-bottom transition-transform duration-300 motion-safe:group-hover:-rotate-12" />
        Coming soon
      </p>
    );
  }

  return (
    <ul className="mt-10 grid gap-4 sm:grid-cols-2">
      {POC_SAMPLES.map((s) => (
        <li key={s.title} className={STAGE}>
          <p className="font-semibold text-neutral-900 dark:text-white">{s.title}</p>
          <p className="mt-1.5 text-[13px] leading-[1.6] text-zinc-600 dark:text-zinc-400">{s.description}</p>
          {s.href && (
            <a
              href={s.href}
              className="mt-3 inline-block rounded text-sm font-medium text-indigo-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:text-indigo-400"
            >
              View sample →
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
