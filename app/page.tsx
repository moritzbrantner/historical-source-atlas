import type { Metadata } from "next";

import { WebOfLinks } from "../components/web-of-links";
import { sourceById, sourceCards } from "../lib/atlas";
import { links, threads } from "../lib/records";
import { t } from "../lib/text";

export const metadata: Metadata = { title: { absolute: t.site }, description: t.description };

export default function Page() {
  // The search text stays out: this page does not search, and it would double the download.
  const sources = sourceCards().map(({ text: _text, ...card }) => ({
    ...card,
    summary: sourceById.get(card.id)!.summary,
  }));
  return <WebOfLinks sources={sources} links={links} threads={threads} />;
}
