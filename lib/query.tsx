"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, Suspense } from "react";

export type Query = Record<string, string | undefined>;

const none = new URLSearchParams();

/**
 * Renders from the page's query. The exported HTML holds the version without a query,
 * so a page has its content before any script runs.
 */
export function WithQuery({ children }: { children: (query: URLSearchParams) => ReactNode }) {
  return (
    <Suspense fallback={children(none)}>
      <FromAddress>{children}</FromAddress>
    </Suspense>
  );
}

function FromAddress({ children }: { children: (query: URLSearchParams) => ReactNode }) {
  return children(new URLSearchParams(useSearchParams()));
}

/** Changes these parameters. Choices add a history entry; sliders and typing replace it. */
export function setQuery(change: Query, mode: "push" | "replace" = "push") {
  const search = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(change)) {
    if (value) search.set(key, value);
    else search.delete(key);
  }
  const query = search.toString();
  const url = window.location.pathname + (query && `?${query}`);
  if (url === window.location.pathname + window.location.search) return;
  window.history[mode === "push" ? "pushState" : "replaceState"](null, "", url);
}

/** The value if it is one of the options, so a broken link shows the default. */
export function oneOf<T extends string>(
  options: readonly T[],
  value: string | null,
  fallback: T,
): T {
  return options.find((option) => option === value) ?? fallback;
}
