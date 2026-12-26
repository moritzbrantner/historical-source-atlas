"use client";

import { Input } from "@moritzbrantner/ui/components/stable/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@moritzbrantner/ui/components/stable/native-select";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";

import { WithQuery, oneOf, setQuery } from "../lib/query";
import type { SourceCard } from "../lib/atlas";
import { sourceHref } from "../lib/site";
import { t } from "../lib/text";
import { years } from "../lib/years";
import { LinkMap } from "./link-map";
import { Choice, useWidth } from "./parts";

type Props = { sources: readonly SourceCard[] };

const first = -2700;
const last = 2000;
const at = (year: number) => ((year - first) / (last - first)) * 100;
const ticks = [-2000, -1000, 1, 1000];

export function SourceList(props: Props) {
  return <WithQuery>{(query) => <List {...props} query={query} />}</WithQuery>;
}

function List({ sources, query }: Props & { query: URLSearchParams }) {
  const search = useId();
  const router = useRouter();
  const [space, width] = useWidth<HTMLDivElement>();
  const kinds = [...new Set(sources.map(({ kind }) => kind))].sort();
  const kind = oneOf(["all", ...kinds], query.get("kind"), "all");
  const view = oneOf(["timeline", "map"], query.get("view"), "timeline");
  const text = query.get("q") ?? "";
  // The address follows a moment after the typing; the field itself must not wait for it.
  const [typed, setTyped] = useState(text);
  useEffect(() => {
    setTyped(new URLSearchParams(window.location.search).get("q") ?? "");
  }, [text]);
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const found = sources.filter(
    (source) =>
      (kind === "all" || source.kind === kind) && words.every((word) => source.text.includes(word)),
  );
  const lit = new Set(found.map(({ id }) => id));

  return (
    <section className="band">
      <div className="controls">
        <div className="control" role="search">
          <label htmlFor={search}>{t.sources.search}</label>
          <Input
            id={search}
            type="search"
            value={typed}
            placeholder={t.sources.searchPlaceholder}
            onChange={(event) => {
              setTyped(event.target.value);
              setQuery({ q: event.target.value }, "replace");
            }}
          />
        </div>
        <label className="control">
          {t.sources.kind}
          <NativeSelect
            value={kind}
            onChange={(event) =>
              setQuery({ kind: event.target.value === "all" ? undefined : event.target.value })
            }
          >
            <NativeSelectOption value="all">{t.sources.allKinds}</NativeSelectOption>
            {kinds.map((value) => (
              <NativeSelectOption key={value} value={value}>
                {t.sources.kinds[value]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <Choice
          label={t.web.view}
          options={[
            { value: "timeline", label: t.sources.timeline },
            { value: "map", label: t.sources.map },
          ]}
          value={view}
          onPick={(next) => setQuery({ view: next === "map" ? "map" : undefined })}
        />
        <p role="status">{t.sources.results(found.length, sources.length)}</p>
      </div>
      {found.length === 0 && <p>{t.sources.none}</p>}
      <div ref={space} className={view === "map" ? "chart-space stage-map dark" : undefined}>
        {view === "map" && width !== null && (
          <LinkMap
            width={width}
            sources={sources}
            links={[]}
            lit={lit}
            label={t.sources.mapLabel}
            onPick={(id) => router.push(sourceHref(id))}
          />
        )}
      </div>
      {view === "timeline" && found.length > 0 && (
        <div className="timeline">
          <div className="time-axis" aria-hidden="true">
            {ticks.map((tick) => (
              <span key={tick} style={{ left: `${at(tick)}%` }}>
                {tick === 1 ? t.gap.ad1 : years(tick, tick)}
              </span>
            ))}
          </div>
          <ol>
            {found.map((source) => (
              <li key={source.id}>
                <Link href={sourceHref(source.id)}>{source.label}</Link>
                <span className="track" data-tip={source.dateLabel}>
                  {ticks.map((tick) => (
                    <i key={tick} className="rule" style={{ left: `${at(tick)}%` }} />
                  ))}
                  <i
                    className="bar"
                    style={{
                      left: `${at(source.startYear)}%`,
                      width: `max(8px, ${at(source.endYear) - at(source.startYear)}%)`,
                    }}
                  />
                </span>
                <span className="quiet">{years(source.startYear, source.endYear)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
