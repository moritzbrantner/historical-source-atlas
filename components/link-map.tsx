"use client";

import { geoNaturalEarth1, geoPath } from "d3-geo";
import { useMemo } from "react";

import type { Card } from "../lib/atlas";
import { type Point, areaAround, spread } from "../lib/dots";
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
  // A name may cover neither another name nor a lit dot.
  const taken = sources
    .filter(({ id }) => lit.has(id))
    .map(({ id }): [number, number, number, number] => {
      const [x, y] = at.get(id)!;
      return [x - size, y - size, x + size, y + size];
    });
  function placeLabel(name: string, [x, y]: Point) {
    const length = name.length * 7.2;
    const left = x + length + 14 > width ? x - length - 10 : x + 10;
    for (const shift of [5, 20, -10, 35, -25]) {
      const box: [number, number, number, number] = [
        left,
        y + shift - 12,
        left + length,
        y + shift + 3,
      ];
      const free =
        left >= 0 &&
        box[1] >= 0 &&
        box[3] <= height &&
        taken.every(
          (other) =>
            box[0] >= other[2] || box[2] <= other[0] || box[1] >= other[3] || box[3] <= other[1],
        );
      if (!free) continue;
      taken.push(box);
      return (
        <text x={left} y={y + shift}>
          {name}
        </text>
      );
    }
    return null;
  }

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
                {on && placeLabel(shortLabel(source.label), [x, y])}
              </SourceMark>
            );
          })}
      </svg>
      <p className="quiet">{t.web.offMap}</p>
    </>
  );
}
