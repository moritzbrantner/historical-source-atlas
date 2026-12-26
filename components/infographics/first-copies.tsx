"use client";

import {
  NativeSelect,
  NativeSelectOption,
} from "@moritzbrantner/ui/components/stable/native-select";
import { Fragment } from "react";

import { type CopyKind, type GapSort, copyKinds, gapRows, workName } from "../../lib/gap";
import { WithQuery, oneOf, setQuery } from "../../lib/query";
import type { WorkRecord } from "../../lib/records";
import { language, t } from "../../lib/text";
import { year, years } from "../../lib/years";
import { Choice, External, Legend } from "../parts";

type Props = { works: readonly WorkRecord[] };

const first = -1850;
const last = 1550;
const at = (value: number) => ((value - first) / (last - first)) * 100;
const ticks = [-1500, -1000, -500, 1, 500, 1000, 1500];

export function FirstCopies(props: Props) {
  return <WithQuery>{(query) => <Gaps {...props} query={query} />}</WithQuery>;
}

/** Rounded to ten years: the dates behind it are no finer than that. */
function gapText(gap: number) {
  const rounded = Math.round(gap / 10) * 10;
  return rounded <= 20 ? t.gap.under : rounded.toLocaleString(language);
}

function Gaps({ works, query }: Props & { query: URLSearchParams }) {
  const copy = oneOf<CopyKind>(copyKinds, query.get("copy"), "scrap");
  const sort = oneOf<GapSort>(["gap", "age"], query.get("sort"), "gap");
  const chosen = works.find(({ id }) => id === query.get("work"));
  const { rows, leftOut } = gapRows(works, copy, sort);

  return (
    <section className="band">
      <div className="controls">
        <Choice
          label={t.gap.copy}
          options={[
            { value: "scrap", label: t.gap.scrap },
            { value: "complete", label: t.gap.complete },
          ]}
          value={copy}
          onPick={(next) => setQuery({ copy: next === "scrap" ? undefined : next })}
        />
        <label className="control">
          {t.gap.sort}
          <NativeSelect
            value={sort}
            onChange={(event) =>
              setQuery({ sort: event.target.value === "age" ? "age" : undefined })
            }
          >
            <NativeSelectOption value="gap">{t.gap.byGap}</NativeSelectOption>
            <NativeSelectOption value="age">{t.gap.byAge}</NativeSelectOption>
          </NativeSelect>
        </label>
      </div>
      <Legend
        items={[
          ["ring", t.gap.legend[0]!],
          copy === "scrap" ? ["dot c1", t.gap.legend[1]!] : ["square c2", t.gap.legend[2]!],
        ]}
      />
      <div className="gaps">
        <div className="gap-row axis" aria-hidden="true">
          <span />
          <span className="track">
            {ticks.map((tick) => (
              <span key={tick} style={{ left: `${at(tick)}%` }}>
                {tick === 1 ? t.gap.ad1 : tick < 0 ? year(tick) : tick}
              </span>
            ))}
          </span>
          <span>{t.gap.years}</span>
        </div>
        {rows.map(({ work, written, copy: copied, gap }) => (
          <Fragment key={work.id}>
            <button
              type="button"
              className="gap-row"
              aria-expanded={chosen?.id === work.id}
              onClick={() => setQuery({ work: chosen?.id === work.id ? undefined : work.id })}
            >
              <span>{workName(work)}</span>
              <span className="track">
                {ticks.map((tick) => (
                  <i key={tick} className="rule" style={{ left: `${at(tick)}%` }} />
                ))}
                <i
                  className={copy === "scrap" ? "span c1" : "span c2"}
                  style={{
                    left: `${at(written)}%`,
                    width: `${Math.max(0, at(copied) - at(written))}%`,
                  }}
                />
                <i className="ring" style={{ left: `${at(written)}%` }} />
                <i
                  className={copy === "scrap" ? "dot c1" : "square c2"}
                  style={{ left: `${at(copied)}%` }}
                />
              </span>
              <b>
                {gapText(gap)}
                {copy === "scrap" && work.caution ? "*" : ""}
              </b>
            </button>
            {chosen?.id === work.id && <WorkNote work={work} />}
          </Fragment>
        ))}
      </div>
      {!chosen && <p className="note">{t.gap.hint}</p>}
      {chosen && leftOut.includes(chosen) && <WorkNote work={chosen} />}
      <p className="quiet">
        {t.gap.leftOut(leftOut.length, works.length, leftOut.map(workName).join("; "))}{" "}
        {t.gap.rough} {copy === "scrap" && t.gap.disputed}
      </p>
    </section>
  );
}

function WorkNote({ work }: { work: WorkRecord }) {
  const { earliestWitness: scrap, earliestNearCompleteWitness: complete } = work;
  const when = (witness: typeof scrap) =>
    witness?.startYear == null
      ? ""
      : `, ${years(witness.startYear, witness.endYear ?? witness.startYear)}`;
  return (
    <div className="note" role="region" aria-label={workName(work)}>
      <p>
        <b>{t.gap.written}:</b> {work.composedBasis}
      </p>
      <p>
        <b>{t.gap.scrap}:</b> {scrap ? scrap.name + when(scrap) : t.gap.notKnown}. {scrap?.extent}
      </p>
      <p>
        <b>{t.gap.complete}:</b> {complete ? complete.name + when(complete) : t.gap.noComplete}.
      </p>
      <p>
        <b>{t.gap.copies}:</b>{" "}
        {work.witnessCount !== null && `${work.witnessCount.toLocaleString(language)}. `}
        {work.countBasis}
        {work.countAsOf && ` (${work.countAsOf})`}.
      </p>
      {work.caution && (
        <p>
          <b>{t.gap.caution}:</b> {work.caution}
        </p>
      )}
      <p>
        {work.howSurvived} {work.note}
      </p>
      <p className="quiet links">
        {work.urls.map((url) => (
          <External key={url} href={url} />
        ))}
      </p>
    </div>
  );
}
