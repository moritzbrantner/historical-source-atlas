"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@moritzbrantner/ui/components/stable/native-select";
import type { CSSProperties } from "react";

import { WithQuery, setQuery } from "../../lib/query";
import type { Reading, VariantRecord, VariantWitness } from "../../lib/records";
import { t } from "../../lib/text";
import { type WitnessGroup, witnessGroup, witnessGroups, witnessScale } from "../../lib/variants";
import { year } from "../../lib/years";
import { External } from "../parts";

type Props = { variants: readonly VariantRecord[] };

const colour = { originals: "var(--c3)", translations: "var(--c2)", writers: "var(--c1)" };

export function VariantReadings(props: Props) {
  return <WithQuery>{(query) => <Variants {...props} query={query} />}</WithQuery>;
}

function Variants({ variants, query }: Props & { query: URLSearchParams }) {
  const variant = variants.find(({ id }) => id === query.get("passage")) ?? variants[0]!;
  const without = query.get("without")?.split(".") ?? [];
  const off = new Set(witnessGroups.filter((group) => without.includes(group)));
  const { at, ticks } = witnessScale(variant.readings.flatMap(({ witnesses }) => witnesses));

  function toggle(group: WitnessGroup) {
    const next = witnessGroups.filter((other) => off.has(other) !== (other === group));
    setQuery({ without: next.join(".") });
  }

  return (
    <section className="band">
      <div className="controls">
        <label className="control">
          {t.variants.passage}
          <NativeSelect
            value={variant.id}
            onChange={(event) =>
              setQuery({
                passage: event.target.value === variants[0]!.id ? undefined : event.target.value,
              })
            }
          >
            {variants.map(({ id, reference, title }) => (
              <NativeSelectOption key={id} value={id}>
                {reference}: {title}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <div className="choice" role="group" aria-label={t.variants.kinds}>
          {witnessGroups.map((group) => (
            <Button
              key={group}
              type="button"
              variant="outline"
              className={off.has(group) ? "switched-off" : undefined}
              aria-pressed={!off.has(group)}
              onClick={() => toggle(group)}
            >
              <i className="square" style={{ background: colour[group] }} aria-hidden="true" />
              {t.variants.groups[group]}
            </Button>
          ))}
        </div>
      </div>
      <p className="lead">{variant.about}</p>
      {variant.readings.map((reading) => (
        <ReadingRows key={reading.label} reading={reading} off={off} at={at} />
      ))}
      <div className="witness axis" aria-hidden="true">
        <span />
        <span className="track">
          {ticks.map((tick) => (
            <span key={tick} style={{ left: `${at(tick)}%` }}>
              {tick === 0 ? t.gap.ad1 : year(tick)}
            </span>
          ))}
        </span>
      </div>
      <section className="note">
        <h2>{t.variants.scholars}</h2>
        <p>{variant.majorityView}</p>
        <p>{variant.explanation}</p>
        {variant.dissent && (
          <p>
            <b>{t.variants.dissent}:</b> {variant.dissent}
          </p>
        )}
        <p className="quiet links">
          {variant.note} {t.variants.summary}: {t.variants.agreement[variant.agreement]}.{" "}
          {[variant.url, ...variant.moreUrls].map((url) => (
            <External key={url} href={url} />
          ))}
        </p>
      </section>
    </section>
  );
}

function ReadingRows({
  reading,
  off,
  at,
}: {
  reading: Reading;
  off: ReadonlySet<WitnessGroup>;
  at: (year: number) => number;
}) {
  const witnesses = reading.witnesses.toSorted(
    (a, b) => (a.dateFrom ?? Infinity) - (b.dateFrom ?? Infinity),
  );
  const oldest = witnesses.find(
    (witness) => witness.dateFrom !== null && !off.has(witnessGroup(witness)),
  );
  return (
    <section className="reading" aria-label={reading.label}>
      <h2>{reading.label}</h2>
      {reading.original && (
        <p className="original" dir="auto">
          {reading.original}
        </p>
      )}
      {reading.text && <p>{reading.text}</p>}
      <p className="quiet">
        {oldest
          ? `${off.size ? t.variants.oldestLeft : t.variants.oldest}: ${oldest.name}, ${oldest.dateText}.`
          : witnesses.length
            ? t.variants.noneLeft
            : t.variants.noneListed}{" "}
        {reading.witnessNote}
      </p>
      <ul>
        {witnesses.map((witness) => (
          <WitnessRow
            key={witness.name + witness.dateText}
            witness={witness}
            off={off.has(witnessGroup(witness))}
            at={at}
          />
        ))}
      </ul>
    </section>
  );
}

function WitnessRow({
  witness,
  off,
  at,
}: {
  witness: VariantWitness;
  off: boolean;
  at: (year: number) => number;
}) {
  const from = witness.dateFrom === null ? null : at(witness.dateFrom);
  const to = from === null ? null : at(witness.dateTo ?? witness.dateFrom!);
  const label: CSSProperties =
    from === null
      ? { left: 0 }
      : from > 58
        ? { right: `calc(${100 - from}% + 8px)` }
        : { left: `calc(max(${to}%, ${from}% + 10px) + 8px)` };
  return (
    <li className={off ? "witness off" : "witness"}>
      <span>
        {witness.name} <small className="inline-date">{witness.dateText}</small>
        {witness.note && <small className="witness-note">{witness.note}</small>}
      </span>
      <span className="track" aria-hidden="true">
        {from !== null && (
          <i
            className="bar"
            style={{
              left: `${from}%`,
              width: `${to! - from}%`,
              background: colour[witnessGroup(witness)],
            }}
          />
        )}
        <small style={label}>{witness.dateText}</small>
      </span>
    </li>
  );
}
