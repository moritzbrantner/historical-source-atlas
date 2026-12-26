"use client";

import Link from "next/link";

import { WithQuery, setQuery } from "../../lib/query";
import type { Telling } from "../../lib/records";
import { sourceHref } from "../../lib/site";
import { t } from "../../lib/text";
import { Choice, External } from "../parts";

type Props = { tellings: readonly Telling[]; labels: Readonly<Record<string, string>> };

export function RivalTellings(props: Props) {
  return <WithQuery>{(query) => <Tellings {...props} query={query} />}</WithQuery>;
}

function Tellings({ tellings, labels, query }: Props & { query: URLSearchParams }) {
  const event = tellings.find(({ id }) => id === query.get("event")) ?? tellings[0]!;
  return (
    <section className="band tint" aria-label={event.label}>
      <Choice
        label={t.tellings.event}
        options={tellings.map(({ id, label }) => ({ value: id, label }))}
        value={event.id}
        onPick={(id) => setQuery({ event: id === tellings[0]!.id ? undefined : id })}
      />
      <div className="versions">
        {event.versions.map((version) => (
          <section key={version.name}>
            <h2>{version.name}</h2>
            <p className="lead">{version.text}</p>
            <p className="quiet">
              {version.source && (
                <>
                  <Link href={sourceHref(version.source)}>{labels[version.source]}</Link>,{" "}
                </>
              )}
              <External href={version.url} />
            </p>
          </section>
        ))}
      </div>
      <div className="pair">
        <section>
          <h2>{t.tellings.common}</h2>
          <p>{event.common}</p>
        </section>
        <section>
          <h2>{t.tellings.apart}</h2>
          <p>{event.apart}</p>
        </section>
      </div>
    </section>
  );
}
