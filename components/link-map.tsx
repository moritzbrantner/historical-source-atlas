"use client";

import { geoNaturalEarth1, geoPath } from "d3-geo";
import { useMemo } from "react";

import type { Card } from "../lib/atlas";
import { areaAround, placeNames, spread } from "../lib/dots";
import type { LinkRecord } from "../lib/records";
import { t } from "../lib/text";
import { linkColour, shortLabel } from "../lib/web";
import { SourceMark } from "./source-mark";
import { land } from "./world";

type MapSource = Pick<Card, "id" | "label" | "found">;

/** The Americas would shrink the crowded middle of the map. */
const onMap = ({ found }: MapSource) => found.lon > -30;

/** Where the sources were found, joined by their links. Labels that would overlap are left to the tooltip. */
export function LinkMap({
  width,
  sources: all,
  links,
  lit,
  label,
  onPick,
}: {
  width: number;
  sources: readonly MapSource[];
  links: readonly LinkRecord[];
  lit: ReadonlySet<string>;
  label: string;
  onPick: (id: string) => void;
}) {
  const height = Math.max(300, Math.min(600, width * 0.52));
  const sources = useMemo(() => all.filter(onMap), [all]);
  const { at, areas, coast } = useMemo(() => {
    const projection = geoNaturalEarth1().fitExtent(
      [
        [26, 26],
        [width - 26, height - 26],
      ],
      {
        type: "MultiPoint",
        coordinates: sources.map(({ found }) => [found.lon, found.lat]),
      },
    );
    const dots = spread(
      sources.map(({ found }) => projection([found.lon, found.lat])!),
      9,
    );
    return {
      coast: geoPath(projection)(land) ?? "",
      at: new Map(sources.map(({ id }, i) => [id, dots[i]!])),
      areas: new Map(sources.map(({ id }, i) => [id, areaAround(dots[i]!, dots, 14)])),
    };
  }, [sources, width, height]);

  // With many sources lit, large dots would merge into one patch.
  const size = lit.size > 20 ? 4 : 6;
  const named = sources.filter(({ id }) => lit.has(id));
  const names = placeNames(
    named.map(({ id, label }) => ({ at: at.get(id)!, radius: size, name: shortLabel(label) })),
    width,
    height,
  );
  const nameAt = new Map(named.map(({ id }, i) => [id, names[i]!]));

  return (
    <>
      <svg
        className="web-chart map"
        viewBox={`0 0 ${width} ${height}`}
        style={{ height }}
        role="group"
        aria-label={label}
      >
        <path className="land" d={coast} />
        {links.map((link) => {
          const [a, b] = [at.get(link.from), at.get(link.to)];
          if (!a || !b) return null;
          const bend = Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.28;
          return (
            <path
              key={link.id}
              className="arc-on"
              data-link={link.id}
              d={`M${a}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - bend} ${b}`}
              stroke={linkColour(link)}
              data-tip={link.topic}
            />
          );
        })}
        {/* Lit sources come last, so nothing covers them. */}
        {sources
          .toSorted((a, b) => Number(lit.has(a.id)) - Number(lit.has(b.id)))
          .map((source) => {
            const [x, y] = at.get(source.id)!;
            const on = lit.has(source.id);
            return (
              <SourceMark
                key={source.id}
                source={source}
                on={on}
                tip={t.web.foundAt(source.label, source.found.label)}
                onPick={onPick}
              >
                <polygon className="target" points={areas.get(source.id)!.join(" ")} />
                <circle cx={x} cy={y} r={on ? size : 3} />
                {nameAt.get(source.id) && (
                  <text {...nameAt.get(source.id)!}>{shortLabel(source.label)}</text>
                )}
              </SourceMark>
            );
          })}
      </svg>
      <p className="quiet">{t.web.offMap}</p>
    </>
  );
}
