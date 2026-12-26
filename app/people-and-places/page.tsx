import type { Metadata } from "next";

import { PageIntro } from "../../components/parts";
import { RecordList } from "../../components/record-list";
import { subjectCards } from "../../lib/atlas";
import { t } from "../../lib/text";

export const metadata: Metadata = { title: t.nav.subjects, description: t.subjects.lead };

export default function Page() {
  return (
    <>
      <PageIntro title={t.subjects.title}>{t.subjects.lead}</PageIntro>
      <RecordList records={subjectCards()} section="subjects" />
    </>
  );
}
