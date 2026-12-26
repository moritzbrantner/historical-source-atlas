import Link from "next/link";

import type { LinkRecord } from "../lib/records";
import { sourceHref } from "../lib/site";
import { t } from "../lib/text";
import { linkColour } from "../lib/web";
import { External } from "./parts";

/** Links with what they rest on. Seen from one source, only the other end is named. */
export function LinkList({
  links,
  labels,
  from,
}: {
  links: readonly LinkRecord[];
  labels: Readonly<Record<string, string>>;
  from?: string;
}) {
  const name = (id: string) => <Link href={sourceHref(id)}>{labels[id]}</Link>;
  return (
    <ul className="records columns">
      {links.map((link) => (
        <li key={link.id}>
          <h3>
            {link.from === from ? (
              name(link.to)
            ) : link.to === from ? (
              name(link.from)
            ) : (
              <>
                {name(link.from)} {t.link.and} {name(link.to)}
              </>
            )}
          </h3>
          <p className="quiet">
            <i className="swatch" style={{ background: linkColour(link) }} aria-hidden="true" />
            {t.link.types[link.type]}: {link.topic}. {t.link.strengths[link.strength]}.
          </p>
          <p>{link.explanation}</p>
          <details>
            <summary>{t.link.evidence}</summary>
            <p>
              {link.evidence} <External href={link.url} />
            </p>
          </details>
        </li>
      ))}
    </ul>
  );
}
