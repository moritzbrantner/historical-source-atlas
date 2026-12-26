"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import Link from "next/link";
import { useMemo } from "react";

import type { Card } from "../lib/atlas";
import { cluster, placeNames } from "../lib/dots";
import { t } from "../lib/text";
import { shortLabel } from "../lib/web";
import { land } from "./world";

type Props = {
  width: number;
  records: readonly Card[];
  label: string;
  href: (id: string) => string;
  /** What a dot says about its record. */
  tip: (label: string, place: string) => string;
  /** One record of each dot that was opened, from the outermost one inwards. */
  path: readonly string[];
  onOpen: (path: readonly string[]) => void;
};

/** The Americas would shrink the crowded middle, so they appear only when nothing else is left. */
const inView = ({ found }: Card) => found.lon > -30;
/** More names than this are easier to find on the map than in a list. */
const mostNames = 40;

/** The place most entries of a dot share, without its finer details. */
function placeOf(members: readonly Card[]) {
  const counts = new Map<string, number>();
  for (const { found } of members) {
    const place = found.label.split(/[,(;]/)[0]!.trim();
    counts.set(place, (counts.get(place) ?? 0) + 1);
  }
  return [...counts].toSorted(([, a], [, b]) => b - a)[0]![0];
}

function layout(records: readonly Card[], width: number, height: number, margin: number) {
  const lons = records.map(({ found }) => found.lon);
  const lats = records.map(({ found }) => found.lat);
  // A single place still needs some land around it.
  const [west, east] = [Math.min(...lons) - margin, Math.max(...lons) + margin];
  const [south, north] = [Math.min(...lats) - margin, Math.max(...lats) + margin];
  const projection = geoNaturalEarth1()
    .rotate([-(west + east) / 2, 0])
    .fitExtent(
      [
        [26, 26],
        [width - 26, height - 26],
      ],
      {
        type: "MultiPoint",
        coordinates: [
          [west, south],
          [west, north],
          [east, south],
          [east, north],
        ],
      },
    )
    .clipExtent([
      [0, 0],
      [width, height],
    ]);
  const dots = cluster(
    records.map((record) => ({
      at: projection([record.found.lon, record.found.lat])!,
      member: record,
    })),
  );
  return { projection, dots };
}

/** Records at their places. Those too close to tell apart share one dot, which opens a closer map. */
export function RecordMap({ width, records, label, href, tip, path, onOpen }: Props) {
  const height = Math.max(300, Math.min(600, width * 0.52));
  const near = useMemo(() => records.filter(inView), [records]);
  const away = near.length > 0 ? records.length - near.length : 0;
  const { dots, coast, here, zoomed } = useMemo(() => {
    let here = near.length > 0 ? near : records;
    let drawn = layout(here, width, height, 4);
    let zoomed = false;
    // The dot whose names are listed because no closer map can part them.
    let listed: readonly Card[] | null = null;
    for (const id of path) {
      const members = drawn.dots.find(({ members }) =>
        members.some((one) => one.id === id),
      )?.members;
      if (!members || members.length === 1) break;
      const closer = layout(members, width, height, 1);
      if (closer.dots.length === 1) {
        listed = members;
        break;
      }
      [here, drawn, zoomed] = [members, closer, true];
    }
    return {
      dots: drawn.dots,
      coast: geoPath(drawn.projection)(land) ?? "",
      here: listed ?? (zoomed && here.length <= mostNames ? here : []),
      zoomed,
    };
  }, [near, records, path, width, height]);

  // On the whole map the names of single entries among large groups would mislead.
  const names = placeNames(
    (zoomed || dots.length <= 12 ? dots : []).map(({ at, members, radius }) => ({
      at,
      radius,
      name: shortLabel(members.length === 1 ? members[0]!.label : placeOf(members)),
    })),
    width,
    height,
  );
  const nameOf = (i: number, members: readonly Card[]) =>
    names[i] && (
      <text className="name" {...names[i]}>
        {shortLabel(members.length === 1 ? members[0]!.label : placeOf(members))}
      </text>
    );

  return (
    <>
      <svg
        className="web-chart map records-map"
        viewBox={`0 0 ${width} ${height}`}
        style={{ height }}
        role="group"
        aria-label={label}
      >
        <path className="land" d={coast} />
        {dots.map(({ at: [x, y], members, radius }, i) => {
          const one = members[0]!;
          if (members.length === 1) {
            return (
              <Link
                key={one.id}
                className="mark on"
                href={href(one.id)}
                aria-label={one.label}
                data-tip={tip(one.label, one.found.label)}
              >
                <circle className="target" cx={x} cy={y} r={radius + 3} />
                <circle cx={x} cy={y} r={radius} />
                {nameOf(i, members)}
              </Link>
            );
          }
          const about = t.recordMap.about(members.length, one.label, members[1]!.label);
          const open = () => onOpen([...path, one.id]);
          return (
            <g
              key={one.id}
              className="mark on"
              role="button"
              tabIndex={0}
              aria-label={about}
              data-tip={about}
              onClick={open}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                open();
              }}
            >
              <circle cx={x} cy={y} r={radius} />
              <text x={x} y={y + 4.5} textAnchor="middle">
                {members.length}
              </text>
              {nameOf(i, members)}
            </g>
          );
        })}
      </svg>
      <div className="map-note">
        {zoomed && (
          <Button type="button" variant="outline" onClick={() => onOpen([])}>
            {t.recordMap.whole}
          </Button>
        )}
        <p className="quiet">
          {dots.some(({ members }) => members.length > 1) && t.recordMap.hint}{" "}
          {away > 0 && !zoomed && t.recordMap.away(away)}
        </p>
      </div>
      <div aria-live="polite">
        {here.length > 0 && (
          <section className="map-note" aria-label={t.recordMap.list(here.length)}>
            <h2>{t.recordMap.list(here.length)}</h2>
            <ul className="spot">
              {here
                .toSorted((a, b) => (a.label < b.label ? -1 : 1))
                .map((record) => (
                  <li key={record.id}>
                    <Link href={href(record.id)}>{record.label}</Link>
                    <span className="quiet">{record.found.label}</span>
                  </li>
                ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
