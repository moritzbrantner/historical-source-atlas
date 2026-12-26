import type { Metadata } from "next";
import Link from "next/link";

import { Preview } from "../../components/infographics/preview";
import { PageIntro } from "../../components/parts";
import { infographicHref, infographicSlugs } from "../../lib/site";
import { t } from "../../lib/text";

export const metadata: Metadata = {
  title: t.nav.infographics,
  description: t.infographics.title,
};

export default function Page() {
  return (
    <>
      <PageIntro title={t.infographics.title}>{t.infographics.lead}</PageIntro>
      <ul className="band gallery">
        {infographicSlugs.map((slug) => (
          <li key={slug}>
            <Link href={infographicHref(slug)}>
              <Preview slug={slug} />
              <h2>{t.infographics.pages[slug].title}</h2>
            </Link>
            <p>{t.infographics.pages[slug].teaser}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
