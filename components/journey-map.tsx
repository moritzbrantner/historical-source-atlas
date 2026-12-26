"use client";

import { geoMercator, geoPath } from "d3-geo";
import { useState } from "react";

import { t } from "../lib/text";
import type { Stop } from "../lib/travels";
import { year } from "../lib/years";
import { External, useWidth } from "./parts";
import { land } from "./world";

function extent(values: number[], share: number, least: number) {
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const pad = Math.max(least, (high - low) * share);
  return [low - pad, high + pad] as const;
}

/** Where an object went after it was found, one stop at a time. */
export function JourneyMap({ stops }: { stops: readonly Stop[] }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [step, setStep] = useState(0);
  return (
    <>
      <div ref={ref} className="journey">
        {width !== null && <Route width={width} stops={stops} step={step} />}
      </div>
      <ol className="steps">
        {stops.map((stop, i) => (
          <li key={i}>
            <button type="button" aria-pressed={i === step} onClick={() => setStep(i)}>
              <b>{stop.year === null ? t.source.unknownYear : year(stop.year)}</b>
              <span>{stop.what}</span>
            </button>
            {stop.url && <External href={stop.url} />}
          </li>
        ))}
      </ol>
    </>
  );
}

function Route({ width, stops, step }: { width: number; stops: readonly Stop[]; step: number }) {
  const height = Math.round(width * 0.68);
  const lon = extent(
    stops.map((stop) => stop.lon),
    0.12,
    3,
  );
  const lat = extent(
    stops.map((stop) => stop.lat),
    0.15,
    2.5,
  );
  const projection = geoMercator()
    .fitExtent(
      [
        [24, 24],
        [width - 24, height - 24],
      ],
      {
        type: "MultiPoint",
        coordinates: [
          [lon[0], Math.max(-70, lat[0])],
          [lon[1], Math.min(78, lat[1])],
        ],
      },
    )
    .clipExtent([
      [0, 0],
      [width, height],
    ]);
  const points = stops.map((stop) => projection([stop.lon, stop.lat]) as [number, number]);
  const here = points[step]!;
  const right = here[0] > width / 2;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ height }}
      role="img"
      aria-label={`${t.source.travelsMap}: ${stops[step]!.place}`}
    >
      <path className="land" d={geoPath(projection)(land) ?? ""} />
      {points.slice(1).map((b, i) => {
        const a = points[i]!;
        const far = Math.hypot(a[0] - b[0], a[1] - b[1]);
        return far < 3 ? null : (
          <path
            key={i}
            className={i < step ? "leg done" : "leg"}
            d={`M${a}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - far * 0.2} ${b}`}
          />
        );
      })}
      {points.map(([x, y], i) => (
        <circle
          key={i}
          className={i === step ? "stop here" : "stop"}
          cx={x}
          cy={y}
          r={i === step ? 8 : 4}
        />
      ))}
      <text
        x={here[0] + (right ? -13 : 13)}
        y={Math.max(16, here[1] - 9)}
        textAnchor={right ? "end" : "start"}
      >
        {stops[step]!.place.split(/[,(]/)[0]!.slice(0, 34)}
      </text>
    </svg>
  );
}
