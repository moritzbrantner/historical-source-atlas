import Link from "next/link";
import type { ReactNode } from "react";

import { type InfographicSlug, infographicHref, infographicSlugs } from "../../lib/site";
import { t } from "../../lib/text";
import { PageIntro } from "../parts";

/** What every infographic page shares: the question, the credits and the way to the others. */
export function Infographic({
  slug,
  credits,
  children,
}: {
  slug: InfographicSlug;
  credits: ReactNode;
  children: ReactNode;
}) {
  const { title, lead } = t.infographics.pages[slug];
  return (
    <article>
      <PageIntro title={title}>{lead}</PageIntro>
      {children}
      <section className="band credits" aria-labelledby="credits">
        <h2 id="credits">{t.infographics.data}</h2>
        <p>{credits}</p>
      </section>
      <nav className="band others" aria-label={t.infographics.all}>
        <ul>
          {infographicSlugs
            .filter((other) => other !== slug)
            .map((other) => (
              <li key={other}>
                <Link href={infographicHref(other)}>{t.infographics.pages[other].title}</Link>
              </li>
            ))}
        </ul>
      </nav>
    </article>
  );
}
