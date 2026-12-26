"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import Link from "next/link";
import { useMemo, useRef } from "react";

import { examples } from "../lib/examples";
import { type Edge, type Node, chain, neighbourhood } from "../lib/graph";
import { WithQuery, setQuery } from "../lib/query";
import { recordHref } from "../lib/site";
import { t } from "../lib/text";
import { Constellation } from "./constellation";
import { FindRecord } from "./find-record";
import { KindIcon } from "./kind-icon";
import { External, PageIntro } from "./parts";

const strengths = { ...t.link.strengths, ...t.relations.strengths };

type Props = { nodes: Readonly<Record<string, Node>>; edges: readonly Edge[] };

export function Connections(props: Props) {
  return <WithQuery>{(query) => <Chain {...props} query={query} />}</WithQuery>;
}

function Chain({ nodes, edges, query }: Props & { query: URLSearchParams }) {
  const around = useMemo(() => neighbourhood(edges), [edges]);
  const records = useMemo(
    () => Object.values(nodes).toSorted((a, b) => (a.label < b.label ? -1 : 1)),
    [nodes],
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const known = (id: string | null) => (id && Object.hasOwn(nodes, id) ? nodes[id] : undefined);
  const [first, second] = examples[0];
  const [asked, wanted] = [known(query.get("from")), known(query.get("to"))];
  const from = asked ?? nodes[wanted?.id === first ? second : first]!;
  const to = wanted ?? nodes[from.id === second ? first : second]!;
  const joined = around.get(from.id) ?? [];
  const steps = useMemo(() => chain(around, from.id, to.id), [around, from, to]);
  const name = (node: Node) => (
    <>
      <KindIcon kind={node.kind} />
      <Link href={recordHref(node)}>{node.label}</Link>
    </>
  );

  return (
    <>
      <section className="stage dark">
        <PageIntro title={t.connections.title}>{t.connections.lead}</PageIntro>
        <div className="controls">
          <FindRecord
            label={t.connections.from}
            placeholder={t.connections.find}
            records={records}
            value={from.label}
            onPick={(id) => setQuery({ from: id, to: to.id })}
          />
          <FindRecord
            label={t.connections.to}
            placeholder={t.connections.find}
            records={records}
            value={to.label}
            onPick={(id) => setQuery({ from: from.id, to: id })}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setQuery({ from: to.id, to: from.id })}
          >
            {t.connections.swap}
          </Button>
        </div>
        <p className="examples inline quiet">
          {t.connections.examples}:{" "}
          {examples.map(([a, b]) => (
            <button key={a + b} type="button" onClick={() => setQuery({ from: a, to: b })}>
              {t.connections.label(nodes[a]!.label, nodes[b]!.label)}
            </button>
          ))}
        </p>
        <div aria-live="polite">
          {from === to ? (
            <p>{t.connections.same}</p>
          ) : steps === null ? (
            <p>{t.connections.none}</p>
          ) : (
            <section aria-label={t.connections.label(from.label, to.label)}>
              <h2>{t.connections.steps(steps.length)}</h2>
              <ol className="chain">
                <li>
                  <h3>{name(from)}</h3>
                </li>
                {steps.map(({ edge, next }) => (
                  <li key={next}>
                    <p className="joint">
                      <b>{edge.to === next ? edge.says : edge.back}</b>
                      <span>
                        {edge.explanation}{" "}
                        <span className="quiet">{strengths[edge.strength]}.</span>{" "}
                        <External href={edge.url} />
                      </span>
                    </p>
                    <h3>{name(nodes[next]!)}</h3>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </section>
      <section className="band" aria-labelledby="around">
        <h2 id="around" ref={heading} tabIndex={-1}>
          {t.subject.around(from.label)}
        </h2>
        <p>
          {joined.length > 0 ? t.connections.around : t.connections.alone}{" "}
          <Link href={recordHref(from)}>{t.connections.open}</Link>
        </p>
        {joined.length > 0 && (
          <Constellation
            center={from}
            steps={joined}
            nodes={nodes}
            onPick={(id) => {
              setQuery({ from: id, to: to.id });
              // The chosen name moves to the middle, so the focus needs another place.
              heading.current?.focus({ preventScroll: true });
            }}
          />
        )}
      </section>
    </>
  );
}
