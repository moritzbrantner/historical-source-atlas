"use client";

import Link from "next/link";

import type { Node, Step } from "../lib/graph";
import { recordHref } from "../lib/site";
import { t } from "../lib/text";
import { shortLabel } from "../lib/web";
import { KindIcon } from "./kind-icon";
import { useWidth } from "./parts";

const kindOrder = ["person", "people", "place", "building", "event", "source"];
const spacing = 21;

/** One record in the middle and what is joined to it around it, sorted by kind. */
export function Constellation({
  center,
  steps,
  nodes,
  onPick,
}: {
  center: Node;
  steps: readonly Pick<Step, "next">[];
  nodes: Readonly<Record<string, Node>>;
  /** Without it, the names lead to their pages. */
  onPick?: (id: string) => void;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const all = [...new Set(steps.map(({ next }) => next))]
    .map((id) => nodes[id]!)
    .sort((a, b) => kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind));
  const size = Math.min(width ?? 0, 620);
  const labelRoom = Math.min(180, size * 0.32);
  const most = Math.floor((2 * Math.PI * (size / 2 - labelRoom)) / spacing);
  const shown = all.length <= most ? all : all.slice(0, most);
  const radius = Math.min(size / 2 - labelRoom, Math.max(92, (all.length * spacing) / 6));
  const half = radius + labelRoom;
  // A few names fit beside the ring; more have to point away from it.
  const upright = shown.length <= (radius < 92 ? 8 : 10);
  const tall = upright ? radius + spacing : half;
  const letters = Math.floor((labelRoom - 24) / 6.7);

  return (
    <div ref={ref} className="constellation">
      {width !== null && (
        <svg
          viewBox={`${-half} ${-tall} ${2 * half} ${2 * tall}`}
          style={{ width: 2 * half, height: 2 * tall }}
          role="group"
          aria-label={t.subject.around(center.label)}
        >
          {shown.map((node, i) => {
            // Starting at the left keeps short lists on both sides of the middle.
            const angle = (360 * i) / shown.length - 180 + 180 / shown.length;
            const flipped = Math.abs(angle) > 90;
            const name = shortLabel(node.label);
            const label = name.length > letters ? `${name.slice(0, letters - 1).trim()}…` : name;
            const turn = upright ? 0 : angle;
            const mark = (
              <g transform={`rotate(${angle}) translate(${radius} 0) rotate(${turn - angle})`}>
                <g transform={flipped && !upright ? "rotate(180)" : undefined}>
                  <rect
                    x={flipped ? 10 - labelRoom : -10}
                    y={-spacing / 2}
                    width={labelRoom}
                    height={spacing}
                  />
                  <KindIcon kind={node.kind} x={-8} y={-8} />
                  <text x={flipped ? -13 : 13} y={4.5} textAnchor={flipped ? "end" : "start"}>
                    {label}
                  </text>
                </g>
              </g>
            );
            const about = `${node.label} (${t.subject.kinds[node.kind].toLowerCase()})`;
            return (
              <g key={node.id}>
                <line
                  x1={Math.cos((angle * Math.PI) / 180) * 34}
                  y1={Math.sin((angle * Math.PI) / 180) * 34}
                  x2={Math.cos((angle * Math.PI) / 180) * (radius - 12)}
                  y2={Math.sin((angle * Math.PI) / 180) * (radius - 12)}
                />
                {onPick ? (
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={about}
                    data-tip={about}
                    onClick={() => onPick(node.id)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      onPick(node.id);
                    }}
                  >
                    {mark}
                  </g>
                ) : (
                  <Link href={recordHref(node)} aria-label={about} data-tip={about}>
                    {mark}
                  </Link>
                )}
              </g>
            );
          })}
          <circle className="middle" r={26} />
          <g transform="scale(1.6)">
            <KindIcon kind={center.kind} x={-8} y={-8} />
          </g>
        </svg>
      )}
      {all.length > shown.length && (
        <p className="quiet">
          {onPick ? (
            <Link href={recordHref(center)}>{t.connections.more(all.length - shown.length)}</Link>
          ) : (
            t.subject.more(all.length - shown.length)
          )}
        </p>
      )}
    </div>
  );
}
