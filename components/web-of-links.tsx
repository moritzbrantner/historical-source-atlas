"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import { Input } from "@moritzbrantner/ui/components/stable/input";
import { Switch } from "@moritzbrantner/ui/components/stable/switch";
import Link from "next/link";
import { type ReactNode, useId, useRef, useState } from "react";

import type { SourceCard } from "../lib/atlas";
import { WithQuery, oneOf, setQuery } from "../lib/query";
import type { LinkRecord, Thread } from "../lib/records";
import { sourceHref } from "../lib/site";
import { t } from "../lib/text";
import { ArcDiagram } from "./arc-diagram";
import { LinkList } from "./link-list";
import { LinkMap } from "./link-map";
import { Choice, Legend, useWidth } from "./parts";

export type WebSource = Omit<SourceCard, "text"> & { summary: string };
type Props = {
  sources: readonly WebSource[];
  links: readonly LinkRecord[];
  threads: readonly Thread[];
};

export function WebOfLinks(props: Props) {
  return <WithQuery>{(query) => <Web {...props} query={query} />}</WithQuery>;
}

const views = [
  { value: "age", label: t.web.byAge },
  { value: "map", label: t.web.onMap },
] as const;

function Web({ sources, links, threads, query }: Props & { query: URLSearchParams }) {
  const [stage, width] = useWidth<HTMLDivElement>();
  const panel = useRef<HTMLElement>(null);
  const source = sources.find(({ id }) => id === query.get("source"));
  const thread = threads.find(({ id }) => id === query.get("thread")) ?? threads[0]!;
  const view = oneOf(["age", "map"], query.get("view"), "age");
  const documented = query.get("documented") === "1";

  const shown = documented ? links.filter((link) => link.strength === "documented") : links;
  const active = shown.filter((link) =>
    source ? link.from === source.id || link.to === source.id : thread.links.includes(link.id),
  );
  const lit = new Set(active.flatMap((link) => [link.from, link.to]));
  if (source) lit.add(source.id);
  const labels = Object.fromEntries(sources.map(({ id, label }) => [id, label]));
  function pick(id: string) {
    setQuery({ source: id, thread: undefined });
    // On narrow screens the chart is several screens tall, so the answer would stay out of sight.
    if (width !== null && width < 1000) panel.current?.scrollIntoView();
  }

  return (
    <>
      <section className="stage dark">
        <header className="intro">
          <h1>{t.web.title(sources.length, links.length)}</h1>
          <p>{t.web.lead}</p>
        </header>
        <Choice
          label={t.web.threads}
          options={threads.map(({ id, label }) => ({ value: id, label }))}
          value={source ? null : thread.id}
          onPick={(id) =>
            setQuery({ thread: id === threads[0]!.id ? undefined : id, source: undefined })
          }
        />
        <div className="controls">
          <Choice
            label={t.web.view}
            options={views}
            value={view}
            onPick={(next) => setQuery({ view: next === "map" ? "map" : undefined })}
          />
          <label className="control">
            <Switch
              checked={documented}
              onCheckedChange={(on) => setQuery({ documented: on ? "1" : undefined })}
            />
            {t.web.documentedOnly}
          </label>
          <FindSource sources={sources} onPick={pick} />
        </div>
        <Legend items={t.web.legend.map((label, i) => [`line c${i + 1}`, label] as const)} />
        <div ref={stage} className="chart-space">
          {width === null ? null : view === "map" ? (
            <LinkMap
              width={width}
              sources={sources}
              links={active}
              lit={lit}
              label={t.web.mapLabel}
              onPick={pick}
            />
          ) : (
            <ArcDiagram
              width={width}
              sources={sources}
              links={shown}
              active={new Set(active.map(({ id }) => id))}
              lit={lit}
              onPick={pick}
            />
          )}
        </div>
      </section>
      <section ref={panel} className="band" aria-live="polite">
        {source ? (
          <header className="intro">
            <h2>{source.label}</h2>
            <p>
              {source.dateLabel}. {source.summary}
            </p>
            <Button asChild>
              <Link href={sourceHref(source.id)}>{t.web.openSource}</Link>
            </Button>
          </header>
        ) : (
          <header className="intro">
            <h2>
              {thread.label}: {t.web.count(active.length)}
            </h2>
            <p>{t.web.threadHint}</p>
          </header>
        )}
        {active.length > 0 ? (
          <LinkList links={active} labels={labels} from={source?.id} />
        ) : (
          <p>{t.web.noLinks}</p>
        )}
      </section>
    </>
  );
}

function FindSource({
  sources,
  onPick,
}: {
  sources: readonly WebSource[];
  onPick: (id: string) => void;
}): ReactNode {
  const [text, setText] = useState("");
  const list = useId();
  const wanted = text.trim().toLowerCase();
  return (
    <form
      className="control"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const found = wanted && sources.find(({ label }) => label.toLowerCase().includes(wanted));
        if (found) onPick(found.id);
      }}
    >
      <label htmlFor={`${list}-input`}>{t.web.find}</label>
      <Input
        id={`${list}-input`}
        list={list}
        value={text}
        placeholder={t.web.findPlaceholder}
        autoComplete="off"
        onChange={(event) => {
          setText(event.target.value);
          const exact = event.target.value.trim().toLowerCase();
          const found = sources.find(({ label }) => label.toLowerCase() === exact);
          if (found) onPick(found.id);
        }}
      />
      <datalist id={list}>
        {sources.map(({ id, label }) => (
          <option key={id} value={label} />
        ))}
      </datalist>
    </form>
  );
}
