"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@moritzbrantner/ui/components/stable/native-select";
import { Slider } from "@moritzbrantner/ui/components/stable/slider";
import { type CSSProperties, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  type Dating,
  type DatingSchool,
  coverage,
  dating,
  datings,
  datingSchools,
  passageNames,
} from "../../lib/papyri";
import { WithQuery, oneOf, setQuery } from "../../lib/query";
import type { Papyri, Papyrus } from "../../lib/records";
import { t } from "../../lib/text";
import { External, Figures, moveAlong, reveal } from "../parts";

type Props = { data: Papyri };

const first = 100;
const last = 800;
const step = 25;
const start = 300;
const at = (value: number) => ((value - 75) / (825 - 75)) * 100;
const span = ({ start, end }: Pick<Dating, "start" | "end">) =>
  start === end ? t.papyri.about(start) : t.papyri.range(start, end);

export function PapyrusCoverage(props: Props) {
  return <WithQuery>{(query) => <Coverage {...props} query={query} />}</WithQuery>;
}

function Coverage({ data, query }: Props & { query: URLSearchParams }) {
  const asked = Number(query.get("year") ?? start);
  const year = asked >= first && asked <= last ? Math.round(asked / step) * step : start;
  const school = oneOf<DatingSchool>(datingSchools, query.get("dates"), "register");
  const show = query.get("show");
  const seen = useMemo(() => coverage(data, year, school), [data, year, school]);
  const [playing, setPlaying] = useState(false);

  const note = useRef<HTMLDivElement>(null);
  const pick = useCallback((next: string) => {
    setQuery({ show: next });
    reveal(note.current);
  }, []);

  const setYear = (next: number) =>
    setQuery({ year: next === start ? undefined : `${next}` }, "replace");

  useEffect(() => {
    // At the end, the address still has to follow a click on Play back to the first year.
    if (!playing || year >= last) return;
    const timer = setTimeout(() => {
      setYear(year + step);
      if (year + step >= last) setPlaying(false);
    }, 420);
    return () => clearTimeout(timer);
  }, [playing, year]);

  const chapters = data.books.flatMap(({ verses }) => verses).length;
  return (
    <section className="stage dark">
      <div className="controls">
        <div className="control wide">
          <span aria-hidden="true">
            {t.papyri.year} <b className="year">{year}</b>
          </span>
          <Slider
            thumbAriaLabel={t.papyri.year}
            min={first}
            max={last}
            step={step}
            value={[year]}
            onValueChange={([next]) => {
              setPlaying(false);
              setYear(next!);
            }}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (!playing && year >= last) setYear(first);
            setPlaying(!playing);
          }}
        >
          {playing ? t.papyri.pause : t.papyri.play}
        </Button>
        <label className="control">
          {t.papyri.datesFrom}
          <NativeSelect
            value={school}
            onChange={(event) =>
              setQuery({
                dates: event.target.value === "register" ? undefined : event.target.value,
              })
            }
          >
            {datingSchools.map((value) => (
              <NativeSelectOption key={value} value={value}>
                {t.papyri.schools[value]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
      </div>
      <Figures
        items={[
          [
            seen.share > 0 && seen.share < 0.01
              ? t.papyri.underOne
              : `${Math.round(seen.share * 100)}%`,
            t.papyri.verses,
          ],
          [`${seen.chapters}`, t.papyri.chapters(chapters)],
          [`${seen.papyri}`, t.papyri.papyri(data.papyri.length)],
        ]}
      />
      {/* While the years run, the list changes several times a second. */}
      <div ref={note} aria-live={playing ? "off" : "polite"}>
        <Details data={data} year={year} school={school} show={show} />
      </div>
      <div className="split">
        <div>
          {data.books.map((book, i) => (
            <div key={book.name} className="book">
              <button
                type="button"
                aria-pressed={show === book.name}
                onKeyDown={moveAlong}
                onClick={() => pick(book.name)}
              >
                {book.name}
              </button>
              {book.verses.map((total, chapter) => (
                <Cell
                  key={chapter}
                  name={`${book.name} ${chapter + 1}`}
                  seen={seen.cells[i]![chapter]!}
                  total={total}
                  year={year}
                  onPick={pick}
                />
              ))}
            </div>
          ))}
        </div>
        <Strips data={data} year={year} school={school} onPick={pick} />
      </div>
    </section>
  );
}

const Cell = memo(function Cell({
  name,
  seen,
  total,
  year,
  onPick,
}: {
  name: string;
  seen: number;
  total: number;
  year: number;
  onPick: (name: string) => void;
}) {
  const text = t.papyri.cell(name, seen, total, year);
  return (
    <button
      type="button"
      className="cell"
      // The books are the keyboard stops; the arrow keys lead on to their chapters.
      tabIndex={-1}
      aria-label={text}
      data-tip={text}
      style={{ "--v": seen ? 18 + (82 * seen) / total : 0 } as CSSProperties}
      onKeyDown={moveAlong}
      onClick={() => onPick(name)}
    />
  );
});

function Strips({
  data,
  year,
  school,
  onPick,
}: {
  data: Papyri;
  year: number;
  school: DatingSchool;
  onPick: (id: string) => void;
}) {
  const rows = useMemo(
    () =>
      data.papyri
        .map((papyrus) => ({ papyrus, date: dating(papyrus, school) }))
        .sort((a, b) => a.date.end - b.date.end || a.date.start - b.date.start),
    [data, school],
  );
  return (
    <section aria-labelledby="strips">
      <h2 id="strips">{t.papyri.strips(data.papyri.length)}</h2>
      <div className="time-axis" aria-hidden="true">
        {[100, 200, 300, 400, 500, 600, 700, 800].map((tick) => (
          <span key={tick} style={{ left: `${at(tick)}%` }}>
            {tick}
          </span>
        ))}
      </div>
      <div className="strips">
        <i className="now" style={{ left: `${at(year)}%` }} />
        {rows.map(({ papyrus, date }) => {
          const text = `${papyrus.id}, ${span(date)} (${date.source ?? t.papyri.schools.register})`;
          return (
            <button
              key={papyrus.id}
              type="button"
              tabIndex={-1}
              className={date.end <= year ? "strip on" : "strip"}
              aria-label={text}
              data-tip={text}
              onClick={() => onPick(papyrus.id)}
            >
              <i
                style={{
                  left: `${at(date.start)}%`,
                  width: `${Math.max(0.8, at(date.end) - at(date.start))}%`,
                }}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Details({
  data,
  year,
  school,
  show,
}: {
  data: Papyri;
  year: number;
  school: DatingSchool;
  show: string | null;
}) {
  const papyrus = data.papyri.find(({ id }) => id === show);
  if (papyrus) return <PapyrusNote data={data} papyrus={papyrus} />;

  const [, name, number] = show?.match(/^(.+?)(?: (\d+))?$/) ?? [];
  const book = data.books.findIndex((entry) => entry.name === name);
  const chapter = number ? Number(number) : null;
  if (book < 0 || (chapter !== null && !data.books[book]!.verses[chapter - 1])) {
    return <p className="note">{t.papyri.hint}</p>;
  }
  const holding = data.papyri
    .filter(({ passages }) =>
      passages.some(([b, c]) => b === book && (chapter === null || c === chapter)),
    )
    .map((papyrus) => ({ papyrus, date: dating(papyrus, school) }))
    .sort((a, b) => a.date.end - b.date.end);
  return (
    <div className="note" role="region" aria-label={show!}>
      <h2>{show}</h2>
      {holding.length === 0 ? (
        <p>{t.papyri.none}</p>
      ) : (
        <ul className="inline">
          {holding.map(({ papyrus, date }) => (
            <li key={papyrus.id}>
              <button type="button" onClick={() => setQuery({ show: papyrus.id })}>
                {papyrus.id}
              </button>{" "}
              {span(date)}
              {date.end > year && ` (${t.papyri.later})`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PapyrusNote({ data, papyrus }: { data: Papyri; papyrus: Papyrus }) {
  const passages = passageNames(data, papyrus);
  const shown = passages.slice(0, 14);
  return (
    <div className="note" role="region" aria-label={papyrus.id}>
      <h2>{papyrus.id}</h2>
      <p>
        {t.papyri.found}: {papyrus.found ?? t.papyri.unknown}. {t.papyri.held}:{" "}
        {papyrus.held ?? t.papyri.unknown}.{" "}
        <External href={papyrus.url}>{t.papyri.record}</External>
      </p>
      {shown.length > 0 && (
        <p>
          {shown.join("; ")}{" "}
          {passages.length > shown.length && t.papyri.more(passages.length - shown.length)}
        </p>
      )}
      <p>
        <b>{t.papyri.dates}:</b>{" "}
        {datings(papyrus)
          .map((date) => {
            const by = date.source ?? t.papyri.schools.register;
            return `${span(date)} (${date.approximated ? `${by}, ${t.papyri.approximated}` : by})`;
          })
          .join("; ")}
      </p>
      {papyrus.note && <p>{papyrus.note}</p>}
    </div>
  );
}
