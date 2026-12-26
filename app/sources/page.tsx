import type { Metadata } from "next";

import { PageIntro } from "../../components/parts";
import { RecordList } from "../../components/record-list";
import { sourceCards } from "../../lib/atlas";
import { t } from "../../lib/text";

export const metadata: Metadata = { title: t.nav.sources, description: t.sources.lead };

export default function Page() {
  return (
    <>
      <PageIntro title={t.sources.title}>{t.sources.lead}</PageIntro>
      <RecordList records={sourceCards()} section="sources" />
    </>
  );
}
