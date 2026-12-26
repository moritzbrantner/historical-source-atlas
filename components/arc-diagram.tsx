"use client";

import type { LinkRecord } from "../lib/records";
import { t } from "../lib/text";
import { linkColour, shortLabel } from "../lib/web";
import type { WebSource } from "./web-of-links";
import { SourceMark } from "./source-mark";

type Props = {
  width: number;
  sources: readonly WebSource[];
  links: readonly LinkRecord[];
  active: ReadonlySet<string>;
  lit: ReadonlySet<string>;
  onPick: (id: string) => void;
};

/** Sources in order of age on one line, joined by arcs. Narrow screens turn it on its side. */
export function ArcDiagram({ width, sources, links, active, lit, onPick }: Props) {
  const wide = width >= 1000;
  const step = wide ? (width - 60) / sources.length : 24;
  const margin = 178;
  const index = new Map(sources.map((source, i) => [source.id, i]));
  const position = (id: string) => (wide ? 46 : 14) + step * (index.get(id)! + 0.5);
  const spanOf = (link: LinkRecord) => Math.abs(position(link.from) - position(link.to));
  const longest = Math.max(...links.map(spanOf)) / 2;
  const base = wide ? Math.min(400, width * 0.33) : margin + 8;
  const height = wide ? base + 190 : sources.length * step + 28;
  const room = wide ? base - 8 : width - margin - 18;

  function arc(link: LinkRecord) {
    const [a, b] = [position(link.from), position(link.to)].toSorted((x, y) => x - y);
    const along = (b! - a!) / 2;
    const out = Math.max(6, room * (along / longest) ** 0.72);
    return wide
      ? `M${a} ${base}A${along} ${out} 0 0 1 ${b} ${base}`
      : `M${base} ${a}A${out} ${along} 0 0 1 ${base} ${b}`;
  }

  return (
    <svg
      className="web-chart"
      viewBox={`0 0 ${width} ${height}`}
      style={{ height }}
      role="group"
      aria-label={t.web.arcLabel}
    >
      {links
        .filter((link) => !active.has(link.id))
        .map((link) => (
          <path key={link.id} className="arc-off" d={arc(link)} />
        ))}
      {links
        .filter((link) => active.has(link.id))
        .map((link) => (
          <path
            key={link.id}
            className="arc-on"
            data-link={link.id}
            d={arc(link)}
            stroke={linkColour(link)}
            data-tip={link.topic}
          />
        ))}
      {sources.map((source) => {
        const p = position(source.id);
        const on = lit.has(source.id);
        const name = shortLabel(source.label);
        return (
          <SourceMark
            key={source.id}
            source={source}
            on={on}
            tip={`${source.label}, ${source.dateLabel}`}
            onPick={onPick}
          >
            {/* The slanted labels sit close together, so the target stays near the dot. */}
            {wide ? (
              <rect x={p - step / 2} y={base - 8} width={step} height={18} />
            ) : (
              <rect x={0} y={p - step / 2} width={base + 8} height={step} />
            )}
            <circle cx={wide ? p : base} cy={wide ? base : p} r={on ? 5.5 : 3} />
            {wide ? (
              <text transform={`translate(${p + 4},${base + 14}) rotate(-62)`} textAnchor="end">
                {name}
              </text>
            ) : (
              <text x={margin - 4} y={p + 5} textAnchor="end">
                {name}
              </text>
            )}
          </SourceMark>
        );
      })}
    </svg>
  );
}
