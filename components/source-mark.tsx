"use client";

import type { ReactNode } from "react";

/** The dot and label of one source in a chart, as a button. */
export function SourceMark({
  source,
  on,
  tip,
  onPick,
  children,
}: {
  source: { id: string; label: string };
  on: boolean;
  tip: string;
  onPick: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <g
      className={on ? "mark on" : "mark"}
      role="button"
      tabIndex={0}
      aria-label={source.label}
      data-source={source.id}
      data-tip={tip}
      onClick={() => onPick(source.id)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onPick(source.id);
      }}
    >
      {children}
    </g>
  );
}
