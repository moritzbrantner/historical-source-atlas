"use client";

import { Fragment } from "react";

import { WithQuery, setQuery } from "../../lib/query";
import type { ScrollBook } from "../../lib/records";
import { t } from "../../lib/text";
import { External, Legend } from "../parts";

type Props = {
  books: readonly ScrollBook[];
  outside: readonly { book: string; manuscripts: number | null; url: string }[];
};

const site = (place: string) =>
  place.includes("Cave 4") ? "c3" : place.includes("Qumran") ? "c2" : "c1";

export function DesertScrolls(props: Props) {
  return <WithQuery>{(query) => <Scrolls {...props} query={query} />}</WithQuery>;
}

function Scrolls({ books, outside, query }: Props & { query: URLSearchParams }) {
  const name = query.get("scroll");
  const chosen = books.flatMap(({ scrolls }) => scrolls).find((scroll) => scroll.name === name);
  const popular = outside.filter(({ book }) => book === "1 Enoch" || book === "Jubilees");
  return (
    <section className="band tint">
      <Legend
        items={[
          ["square c3", t.scrolls.legend[0]!],
          ["square c2", t.scrolls.legend[1]!],
          ["square c1", t.scrolls.legend[2]!],
        ]}
      />
      <div className="note" aria-live="polite">
        {chosen && (
          <>
            <h2>{chosen.name}</h2>
            <p>
              {chosen.place}.{" "}
              {chosen.dateText ? t.scrolls.copied(chosen.dateText) : t.scrolls.noDate}{" "}
              {chosen.language && `${chosen.language}. `}
              <External href={chosen.url}>{t.scrolls.record}</External>
            </p>
          </>
        )}
        <p>
          {t.scrolls.outside(
            popular
              .map(({ book, manuscripts }) => `${book} (${manuscripts})`)
              .join(` ${t.link.and} `),
          )}{" "}
          <External href={popular[0]!.url}>{t.scrolls.outsideLink}</External>
        </p>
      </div>
      <dl className="scrolls">
        {books.map(({ book, scrolls }) => (
          <Fragment key={book}>
            <div>
              <dt>{book}</dt>
              <dd>
                {scrolls.length === 0 && <span className="quiet">{t.scrolls.none}</span>}
                {scrolls.map((scroll, i) => {
                  const text = `${scroll.name}, ${scroll.place}, ${scroll.dateText ?? t.scrolls.undated}`;
                  return (
                    <button
                      key={scroll.name}
                      type="button"
                      className={site(scroll.place)}
                      // One keyboard stop per book; the arrow keys move along the row.
                      tabIndex={i === 0 ? 0 : -1}
                      aria-pressed={scroll.name === chosen?.name}
                      aria-label={text}
                      data-tip={text}
                      onKeyDown={(event) => {
                        const { currentTarget: button, key } = event;
                        const next =
                          key === "ArrowRight"
                            ? button.nextElementSibling
                            : key === "ArrowLeft"
                              ? button.previousElementSibling
                              : null;
                        if (next instanceof HTMLButtonElement) next.focus();
                      }}
                      onClick={() => setQuery({ scroll: scroll.name })}
                    />
                  );
                })}
              </dd>
              <dd>
                <b>{scrolls.length}</b>
              </dd>
            </div>
          </Fragment>
        ))}
      </dl>
    </section>
  );
}
