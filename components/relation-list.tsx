import Link from "next/link";

import type { Node } from "../lib/graph";
import type { RelationRecord } from "../lib/records";
import { recordHref } from "../lib/site";
import { t } from "../lib/text";
import { span } from "../lib/years";
import { KindIcon } from "./kind-icon";
import { External } from "./parts";

/** Everything joined to one record, grouped by what joins it, with what each claim rests on. */
export function RelationList({
  relations,
  from,
  nodes,
}: {
  relations: readonly RelationRecord[];
  from: string;
  nodes: ReadonlyMap<string, Node>;
}) {
  const groups = new Map<string, { relation: RelationRecord; other: Node }[]>();
  for (const relation of relations) {
    const forwards = relation.from === from;
    const name = t.relations.types[relation.type][forwards ? 0 : 1];
    const other = nodes.get(forwards ? relation.to : relation.from)!;
    groups.set(name, [...(groups.get(name) ?? []), { relation, other }]);
  }
  return (
    <div className="relations">
      {[...groups].map(([name, entries]) => (
        <section key={name}>
          <h3>{name}</h3>
          <ul className="records">
            {entries.map(({ relation, other }) => (
              <li key={`${relation.type} ${other.id}`}>
                <h4>
                  <KindIcon kind={other.kind} />
                  <Link href={recordHref(other)}>{other.label}</Link>
                </h4>
                <p>{relation.explanation}</p>
                <details>
                  <summary>
                    {[
                      span(relation.startYear, relation.endYear),
                      t.relations.strengths[relation.strength],
                    ]
                      .filter(Boolean)
                      .join(". ")}
                    . {t.relations.evidence}
                  </summary>
                  <p>
                    {relation.evidence} <External href={relation.url} />
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
