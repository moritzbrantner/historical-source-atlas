import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Citations } from "../../../components/citations";
import { Constellation } from "../../../components/constellation";
import { Dispute } from "../../../components/dispute";
import { Facts } from "../../../components/facts";
import { PageIntro } from "../../../components/parts";
import { PlacesMap } from "../../../components/places-map";
import { RelationList } from "../../../components/relation-list";
import { aroundRecord, nodes, pointsAround, subjectById, subjectPage } from "../../../lib/atlas";
import { subjects } from "../../../lib/records";
import { t } from "../../../lib/text";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => subjects.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const subject = subjectById.get((await params).id);
  return { title: subject?.label, description: subject?.summary };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const page = subjectPage(id);
  if (!page) notFound();
  const { subject, relations } = page;
  const { point, dispute } = subject;
  return (
    <article>
      <PageIntro title={subject.label}>{subject.summary}</PageIntro>
      <div className="band source">
        <div>
          <p>{subject.surprise}</p>
          <Facts
            facts={[
              [t.subjects.kind, t.subject.kinds[subject.kind]],
              [t.subject.also, subject.also.join(", ")],
              [t.subject.date, subject.dateLabel],
              [t.subject.basis, subject.dateBasis],
              [
                t.subject.where,
                `${point.label}${point.certainty === "certain" ? "" : ` (${point.certainty})`}`,
              ],
            ]}
          />
          <PlacesMap label={t.subject.mapLabel(subject.label)} points={pointsAround(id)} />
        </div>
        <Constellation {...aroundRecord(id)} />
      </div>
      {dispute && <Dispute {...dispute} />}
      <section className="band" aria-labelledby="connections">
        <h2 id="connections">{t.subject.connections(relations.length)}</h2>
        <p>
          <Link href={`/connections/?from=${id}`}>{t.subject.chain}</Link>
        </p>
        <RelationList relations={relations} from={id} nodes={nodes} />
        <Citations citations={subject.citations} />
      </section>
    </article>
  );
}
