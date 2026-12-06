"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Geometry =
  | { route: "below"; d: string; head: string; labelX: number; labelY: number }
  | { route: "side"; d: string; head: string };

/**
 * Dashed relationship line from `[data-reuse="from"]` to `[data-reuse="to"]`, measured so it
 * stays attached to both at every width. When the target sits left of the source (horizontal
 * flow) the line runs under the row with a label beneath; when it sits above (stacked flow)
 * the line runs through the container's right padding.
 */
export function ReuseLoop({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [g, setG] = useState<Geometry | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const from = el.querySelector('[data-reuse="from"]');
      const to = el.querySelector('[data-reuse="to"]');
      if (!from || !to) return;
      const box = el.getBoundingClientRect();
      const f = from.getBoundingClientRect();
      const t = to.getBoundingClientRect();
      const x = (r: DOMRect, at: number) => r.left + r.width * at - box.left;
      const y = (v: number) => v - box.top;

      if (t.right < f.left) {
        const fx = x(f, 0.5);
        const tx = x(t, 0.5);
        const below = Math.max(y(f.bottom), y(t.bottom)) + 28;
        const ty = y(t.bottom) + 1;
        setG({
          route: "below",
          d: `M ${fx} ${y(f.bottom)} V ${below} H ${tx} V ${ty}`,
          head: `M ${tx - 4} ${ty + 5} L ${tx} ${ty} L ${tx + 4} ${ty + 5}`,
          labelX: (fx + tx) / 2,
          labelY: below + 10,
        });
      } else {
        const gutter = parseFloat(getComputedStyle(el).paddingRight) || 0;
        const rail = box.width - gutter / 2;
        const fy = y(f.top + f.height / 2);
        const ty = y(t.top + t.height / 2);
        const tx = t.right - box.left;
        setG({
          route: "side",
          d: `M ${f.right - box.left} ${fy} H ${rail} V ${ty} H ${tx}`,
          head: `M ${tx + 5} ${ty - 4} L ${tx} ${ty} L ${tx + 5} ${ty + 4}`,
        });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll("[data-reuse]").forEach((n) => ro.observe(n));
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      {children}
      {g && (
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-indigo-500 dark:text-indigo-400">
          <path d={g.d} fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="5 4" />
          <path d={g.head} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {g?.route === "below" && (
        <p
          aria-hidden
          className="absolute -translate-x-1/2 whitespace-nowrap text-[14px] text-indigo-700 dark:text-indigo-300"
          style={{ left: g.labelX, top: g.labelY }}
        >
          {label}
        </p>
      )}
    </div>
  );
}
