"use client";

import { Slider } from "@moritzbrantner/ui/components/stable/slider";

import { WithQuery, setQuery } from "../../lib/query";
import type { Century } from "../../lib/records";
import { language, t } from "../../lib/text";
import { Figures } from "../parts";

type Props = { centuries: readonly Century[] };

const start = 4;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function MedievalPile(props: Props) {
  return <WithQuery>{(query) => <Pile {...props} query={query} />}</WithQuery>;
}

function Pile({ centuries, query }: Props & { query: URLSearchParams }) {
  const asked = Number(query.get("century") ?? start);
  const century = centuries.some((entry) => entry.century === asked) ? asked : start;
  const setCentury = (next: number) =>
    setQuery({ century: next === start ? undefined : `${next}` }, "replace");

  const before = centuries.filter((entry) => entry.century <= century);
  const count = sum(before.map(({ total }) => total));
  const all = sum(centuries.map(({ total }) => total));
  const most = Math.max(...centuries.map(({ total }) => total));
  const share = (count / all) * 100;
  const label = t.pile.ordinal(century);

  return (
    <section className="band">
      <div className="controls">
        <div className="control wide">
          <span aria-hidden="true">
            {t.pile.upTo} <b className="year">{century}</b>
          </span>
          <Slider
            thumbAriaLabel={t.pile.upTo}
            min={centuries[0]!.century}
            max={centuries.at(-1)!.century}
            value={[century]}
            onValueChange={([next]) => setCentury(next!)}
          />
        </div>
      </div>
      <Figures
        items={[
          [count.toLocaleString(language), t.pile.upToFigure(all.toLocaleString(language), label)],
          [`${share < 1 ? share.toFixed(1) : Math.round(share)}%`, t.pile.share],
          [`${sum(before.map(({ papyri }) => papyri))}`, t.pile.papyri],
        ]}
      />
      <div className="pile">
        {centuries.map((entry) => {
          const text = t.pile.bar(t.pile.ordinal(entry.century), entry);
          return (
            <button
              key={entry.century}
              type="button"
              className={entry.century <= century ? "on" : undefined}
              aria-label={text}
              data-tip={text}
              onClick={() => setCentury(entry.century)}
            >
              <span>{entry.total}</span>
              <i style={{ height: `${Math.max(1, (entry.total / most) * 235)}px` }} />
              {entry.century}
            </button>
          );
        })}
      </div>
      <p className="quiet">{t.pile.axis}</p>
    </section>
  );
}
