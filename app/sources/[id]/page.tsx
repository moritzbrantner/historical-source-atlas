import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { JourneyMap } from "../../../components/journey-map";
import { LinkList } from "../../../components/link-list";
import { External, PageIntro } from "../../../components/parts";
import { sourceById, sourceCards, sourcePage } from "../../../lib/atlas";
import { sources } from "../../../lib/records";
import { travels } from "../../../lib/travels";
import { sourceHref } from "../../../lib/site";
import { t } from "../../../lib/text";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => sources.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const source = sourceById.get((await params).id);
  return { title: source?.label, description: source?.summary };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const page = sourcePage(id);
  if (!page) notFound();
  const { source, links } = page;
  const { quote, dispute, found } = source;
  const order = sourceCards();
  const place = order.findIndex((card) => card.id === id);
  const neighbours = [
    [t.source.older, order[place - 1]],
    [t.source.younger, order[place + 1]],
  ] as const;
  const labels = Object.fromEntries(sources.map(({ id, label }) => [id, label]));
  const facts: [string, ReactNode][] = [
    [t.source.date, source.dateLabel],
    [t.source.basis, source.dateBasis],
    [t.source.textDate, source.textDateNote],
    [
      t.source.found,
      `${found.label}${found.certainty === "certain" ? "" : ` (${found.certainty})`}`,
    ],
    [t.source.foundHow, source.foundHow],
    [
      t.source.held,
      source.held.map(({ label, shelfmark }) => (
        <span key={label + shelfmark} className="line">
          {shelfmark ? `${label}, ${shelfmark}` : label}
        </span>
      )),
    ],
    [t.source.languages, source.languages.join(", ")],
    [t.source.material, source.material],
    [t.source.survived, source.survivedBy],
    [t.source.see, source.imageUrl && <External href={source.imageUrl} />],
  ];

  return (
    <article>
      <PageIntro title={source.label}>{source.summary}</PageIntro>
      <div className="band source">
        <div>
          <p>{source.surprise}</p>
          {quote && (
            <blockquote>
              <p>“{quote.text}”</p>
              <footer>
                {quote.locator}. {quote.translator && t.source.translation(quote.translator)}{" "}
                <External href={quote.url} />
              </footer>
            </blockquote>
          )}
          <dl className="facts">
            {facts
              .filter(([, value]) => value)
              .map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
        </div>
        <section aria-labelledby="travels">
          <h2 id="travels">{t.source.travels}</h2>
          <JourneyMap stops={travels(source)} />
        </section>
      </div>
      {dispute && (
        <section className="band tint" aria-labelledby="dispute">
          <h2 id="dispute">{dispute.question}</h2>
          <ul className="records columns">
            {dispute.positions.map((position) => (
              <li key={position.claim}>
                <p>{position.claim}</p>
                <p className="quiet">
                  {position.heldBy}. <External href={position.url} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="band" aria-labelledby="links">
        <h2 id="links">{t.source.links(links.length)}</h2>
        <p>
          <Link href={`/?source=${id}`}>{t.source.showInWeb}</Link>
        </p>
        <LinkList links={links} labels={labels} from={id} />
        <details>
          <summary>
            {t.source.citations} ({source.citations.length})
          </summary>
          <ul>
            {source.citations.map((citation) => (
              <li key={citation.url + citation.title}>
                <External href={citation.url}>{citation.title}</External>, {citation.publisher}.{" "}
                <span className="quiet">{citation.supports}</span>
              </li>
            ))}
          </ul>
        </details>
      </section>
      <nav className="neighbours" aria-label={t.source.neighbours}>
        {neighbours.map(([name, card]) =>
          card ? (
            <Link key={name} href={sourceHref(card.id)}>
              <span className="quiet">{name}</span> {card.label}
            </Link>
          ) : null,
        )}
      </nav>
    </article>
  );
}
