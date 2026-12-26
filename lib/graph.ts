import type { LinkStrength, RelationStrength } from "./records";
import type { RecordKind } from "./relations";

/** Everything with a page, and every proven connection, small enough to send to the browser. */
export type Node = { id: string; label: string; kind: RecordKind; also?: readonly string[] };
export type Edge = {
  from: string;
  to: string;
  /** What `from` has to do with `to`, and the other way round. */
  says: string;
  back: string;
  strength: LinkStrength | RelationStrength;
  explanation: string;
  url: string;
};
export type Step = { edge: Edge; next: string };

/** The connections of each record. */
export function neighbourhood(edges: readonly Edge[]): Map<string, Step[]> {
  const around = new Map<string, Step[]>();
  const add = (id: string, step: Step) => around.set(id, [...(around.get(id) ?? []), step]);
  for (const edge of edges) {
    add(edge.from, { edge, next: edge.to });
    add(edge.to, { edge, next: edge.from });
  }
  return around;
}

/**
 * The shortest chain between two records. Each step costs more the busier the record it
 * reaches: otherwise nearly every chain would run through the British Museum. A tradition
 * costs a little extra, so that it is taken only where nothing firmer is as short.
 */
export function chain(
  around: ReadonlyMap<string, readonly Step[]>,
  from: string,
  to: string,
): Step[] | null {
  const cost = new Map([[from, 0]]);
  const came = new Map<string, { step: Step; previous: string }>();
  const open = new Set([from]);
  while (open.size > 0) {
    let here = "";
    for (const id of open) if (!here || cost.get(id)! < cost.get(here)!) here = id;
    if (here === to) break;
    open.delete(here);
    for (const step of around.get(here) ?? []) {
      const busy = Math.log2(1 + (around.get(step.next)?.length ?? 0));
      const told = step.edge.strength === "tradition" ? 0.1 : 0;
      const total = cost.get(here)! + 1 + told + (step.next === to ? 0 : busy / 4);
      if (total >= (cost.get(step.next) ?? Infinity)) continue;
      cost.set(step.next, total);
      came.set(step.next, { step, previous: here });
      open.add(step.next);
    }
  }
  if (from !== to && !came.has(to)) return null;
  const steps: Step[] = [];
  for (let id = to; id !== from;) {
    const { step, previous } = came.get(id)!;
    steps.unshift(step);
    id = previous;
  }
  return steps;
}
