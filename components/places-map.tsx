"use client";

import { geoMercator, geoPath } from "d3-geo";

import type { MapPoint } from "../lib/atlas";
import { spread } from "../lib/dots";
import { shortLabel } from "../lib/web";
import { useWidth } from "./parts";
import { land } from "./world";

/** The first point large and named, the others small with their names in the tooltip. */
export function PlacesMap({ label, points }: { label: string; points: readonly MapPoint[] }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  return (
    <div ref={ref} className="journey">
      {width !== null && <Drawing width={width} label={label} points={points} />}
    </div>
  );
}

function Drawing({
  width,
  label,
  points,
}: {
  width: number;
  label: string;
  points: readonly MapPoint[];
}) {
  const height = Math.round(width * 0.55);
  const main = points[0]!;
  // One far-off point, often a museum, must not shrink the region to a speck.
  const near = points.filter(
    ({ lat, lon }) => Math.abs(lat - main.lat) < 25 && Math.abs(lon - main.lon) < 40,
  );
  const reach = (values: number[], middle: number, least: number) =>
    Math.max(least, ...values.map((value) => Math.abs(value - middle)));
  const dx = reach(
    near.map(({ lon }) => lon),
    main.lon,
    7,
  );
  const dy = reach(
    near.map(({ lat }) => lat),
    main.lat,
    4,
  );
  const projection = geoMercator()
    .fitExtent(
      [
        [20, 20],
        [width - 20, height - 20],
      ],
      {
        type: "MultiPoint",
        coordinates: [
          [main.lon - dx, Math.max(-70, main.lat - dy)],
          [main.lon + dx, Math.min(78, main.lat + dy)],
        ],
      },
    )
    .clipExtent([
      [0, 0],
      [width, height],
    ]);
  const dots = spread(
    near.map(({ lon, lat }) => projection([lon, lat]) as [number, number]),
    9,
  );
  const [x, y] = dots[0]!;
  const right = x > width / 2;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ height }} role="img" aria-label={label}>
      <path className="land" d={geoPath(projection)(land) ?? ""} />
      {near.slice(1).map((point, i) => (
        <circle
          key={point.id}
          className="stop"
          cx={dots[i + 1]![0]}
          cy={dots[i + 1]![1]}
          r={5}
          data-tip={point.label}
        />
      ))}
      <circle className="stop here" cx={x} cy={y} r={8} />
      <text x={x + (right ? -13 : 13)} y={Math.max(16, y - 9)} textAnchor={right ? "end" : "start"}>
        {shortLabel(main.label)}
      </text>
    </svg>
  );
}
