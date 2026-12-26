"use client";

import { WithQuery, oneOf, setQuery } from "../../lib/query";
import { type CanonView, canonBooks, canonViews, listName } from "../../lib/canon";
import type { Canon, CanonStatus } from "../../lib/records";
import { t } from "../../lib/text";
import { Choice, External, Legend } from "../parts";

type Props = { canon: Canon };

const marks: Record<CanonStatus | "unclear", { className: string; sign: string }> = {
  included: { className: "status included", sign: "" },
  disputed: { className: "status disputed", sign: "" },
  excluded: { className: "status excluded", sign: "×" },
  "not mentioned": { className: "status absent", sign: "" },
  lost: { className: "status lost", sign: "" },
  unclear: { className: "status unclear", sign: "?" },
};
const statuses = Object.keys(marks) as (keyof typeof marks)[];

export function CanonLists(props: Props) {
  return <WithQuery>{(query) => <Lists {...props} query={query} />}</WithQuery>;
}

function Lists({ canon, query }: Props & { query: URLSearchParams }) {
  const view = oneOf<CanonView>(canonViews, query.get("books"), "edge");
  const books = canonBooks(canon, view);
  const chosen = canon.lists.find(({ list }) => list === query.get("list"));
  const book = chosen && books.find((name) => name === query.get("book"));
  const status = book ? chosen.status[book] : undefined;

  return (
    <section className="band tint">
      <Choice
        label={t.canon.books}
        options={canonViews.map((value) => ({ value, label: t.canon.views[value] }))}
        value={view}
        onPick={(next) => setQuery({ books: next === "edge" ? undefined : next, book: undefined })}
      />
      <Legend
        items={statuses.map((name) => [marks[name].className, t.canon.legend[name]] as const)}
      />
      <div className="note" aria-live="polite">
        {chosen ? (
          <>
            <h2>{chosen.list}</h2>
            <p>
              {chosen.dateText}.{" "}
              {chosen.place && chosen.place !== "Unknown"
                ? `${chosen.place}.`
                : t.canon.placeUnknown}
            </p>
            {book && (
              <p>
                <b>
                  {book}: {t.canon.legend[status ?? "unclear"]}.
                </b>{" "}
                {chosen.statusDetail?.[book] ?? (status && canon.statusValues[status])}
              </p>
            )}
            <p>
              {chosen.note} <External href={chosen.url} />
            </p>
          </>
        ) : (
          <p>{t.canon.hint}</p>
        )}
      </div>
      <div className="matrix" tabIndex={0} role="region" aria-label={t.canon.views[view]}>
        <table>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">{t.canon.book}</span>
              </th>
              {canon.lists.map(({ list }) => (
                <th key={list} scope="col">
                  <button
                    type="button"
                    aria-pressed={list === chosen?.list}
                    onClick={() => setQuery({ list, book: undefined })}
                  >
                    {listName(list)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {books.map((name) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {canon.lists.map(({ list, status }) => {
                  const value = status[name] ?? "unclear";
                  const text = t.canon.cell(name, list, t.canon.legend[value]);
                  return (
                    <td key={list}>
                      <button
                        type="button"
                        tabIndex={-1}
                        className={marks[value].className}
                        aria-label={text}
                        data-tip={text}
                        onClick={() => setQuery({ list, book: name })}
                      >
                        {marks[value].sign}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
