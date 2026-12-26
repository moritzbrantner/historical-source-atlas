"use client";

import { Input } from "@moritzbrantner/ui/components/stable/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@moritzbrantner/ui/components/stable/native-select";
import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";

import { WithQuery, oneOf, setQuery } from "../lib/query";
import type { Card } from "../lib/atlas";
import { sourceHref, subjectHref } from "../lib/site";
import { t } from "../lib/text";
import { span, year } from "../lib/years";
import { Choice, useWidth } from "./parts";
import { RecordMap } from "./record-map";

/** `section` names the interface text of the list. */
type Props = { records: readonly Card[]; section: "sources" | "subjects" };

const first = -3300;
const last = 2000;
/** Older records start at the left edge. */
const at = (value: number) => ((Math.max(first, value) - first) / (last - first)) * 100;
const ticks = [-3000, -2000, -1000, 1, 1000];

export function RecordList(props: Props) {
  return <WithQuery>{(query) => <List {...props} query={query} />}</WithQuery>;
}

function List({ records, section, query }: Props & { query: URLSearchParams }) {
  const text = t[section];
  const href = section === "sources" ? sourceHref : subjectHref;
  const search = useId();
  const [space, width] = useWidth<HTMLDivElement>();
  const kinds = [...new Set(records.map(({ kind }) => kind))].sort();
  const kind = oneOf(["all", ...kinds], query.get("kind"), "all");
  const view = oneOf(["timeline", "map"], query.get("view"), "timeline");
  const asked = query.get("q") ?? "";
  const opened = query.get("near") ?? "";
  const near = useMemo(() => opened.split(" ").filter(Boolean), [opened]);
  // The address follows a moment after the typing; the field itself must not wait for it.
  const [typed, setTyped] = useState(asked);
  useEffect(() => {
    setTyped(new URLSearchParams(window.location.search).get("q") ?? "");
  }, [asked]);
  const words = asked.toLowerCase().split(/\s+/).filter(Boolean);
  const found = records.filter(
    (record) =>
      (kind === "all" || record.kind === kind) && words.every((word) => record.text.includes(word)),
  );

  return (
    <section className="band">
      <div className="controls">
        <div className="control" role="search">
          <label htmlFor={search}>{text.search}</label>
          <Input
            id={search}
            type="search"
            value={typed}
            placeholder={text.searchPlaceholder}
            onChange={(event) => {
              setTyped(event.target.value);
              setQuery({ q: event.target.value }, "replace");
            }}
          />
        </div>
        <label className="control">
          {text.kind}
          <NativeSelect
            value={kind}
            onChange={(event) =>
              setQuery({ kind: event.target.value === "all" ? undefined : event.target.value })
            }
          >
            <NativeSelectOption value="all">{text.allKinds}</NativeSelectOption>
            {kinds.map((value) => (
              <NativeSelectOption key={value} value={value}>
                {text.kinds[value]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <Choice
          label={t.web.view}
          options={[
            { value: "timeline", label: text.timeline },
            { value: "map", label: text.map },
          ]}
          value={view}
          onPick={(next) => setQuery({ view: next === "map" ? "map" : undefined, near: undefined })}
        />
        <p role="status">{text.results(found.length, records.length)}</p>
      </div>
      {found.length === 0 && <p>{text.none}</p>}
      <div ref={space} className={view === "map" ? "chart-space stage-map dark" : undefined}>
        {view === "map" && width !== null && found.length > 0 && (
          <RecordMap
            width={width}
            records={found}
            label={text.mapLabel}
            href={href}
            tip={section === "sources" ? t.web.foundAt : t.subject.at}
            path={near}
            onOpen={(path) => setQuery({ near: path.join(" ") || undefined })}
          />
        )}
      </div>
      {view === "timeline" && found.length > 0 && (
        <div className="timeline">
          <div className="time-axis" aria-hidden="true">
            {ticks.map((tick) => (
              <span key={tick} style={{ left: `${at(tick)}%` }}>
                {tick === 1 ? t.gap.ad1 : year(tick)}
              </span>
            ))}
          </div>
          <ol>
            {found.map((record) => (
              <li key={record.id}>
                <Link href={href(record.id)}>{record.label}</Link>
                <span className="track" data-tip={record.dateLabel}>
                  {ticks.map((tick) => (
                    <i key={tick} className="rule" style={{ left: `${at(tick)}%` }} />
                  ))}
                  <Bar {...record} />
                </span>
                <span className="quiet">{span(record.startYear, record.endYear)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

/** Peoples, places and buildings without an end are still there; of others the end is not known. */
const lasting = new Set(["people", "place", "building"]);

function Bar({ kind, startYear, endYear }: Card) {
  if (startYear === null && endYear === null) return null;
  const lasts = endYear === null && lasting.has(kind);
  const shape = startYear === null ? "bar until" : endYear === null && !lasts ? "bar open" : "bar";
  const from = at(startYear ?? endYear!);
  const width = lasts ? 100 - from : endYear === null ? 0 : at(endYear) - from;
  return <i className={shape} style={{ left: `${from}%`, width: `max(8px, ${width}%)` }} />;
}
