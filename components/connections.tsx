"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import Link from "next/link";
import { useMemo } from "react";

import { examples } from "../lib/examples";
import { type Edge, type Node, chain, neighbourhood } from "../lib/graph";
import { WithQuery, setQuery } from "../lib/query";
import { recordHref } from "../lib/site";
import { t } from "../lib/text";
import { Constellation } from "./constellation";
import { FindRecord } from "./find-record";
import { KindIcon } from "./kind-icon";
import { External, PageIntro } from "./parts";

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
  const known = (id: string | null) => (id ? nodes[id] : undefined);
  const from = known(query.get("from")) ?? nodes[examples[0][0]]!;
  const wanted = known(query.get("to"));
  const to = wanted ?? nodes[examples[0][from.id === examples[0][1] ? 0 : 1]]!;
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
                        {edge.explanation} <External href={edge.url} />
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
        <h2 id="around">{t.subject.around(from.label)}</h2>
        <p>
          {t.connections.around} <Link href={recordHref(from)}>{t.connections.open}</Link>
        </p>
        <Constellation
          center={from}
          steps={around.get(from.id) ?? []}
          nodes={nodes}
          onPick={(id) => setQuery({ from: id, to: to.id })}
        />
      </section>
    </>
  );
}
