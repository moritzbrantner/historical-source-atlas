import type { Metadata } from "next";

import { External, PageIntro } from "../../components/parts";
import { repository } from "../../lib/site";
import { t } from "../../lib/text";

export const metadata: Metadata = { title: t.nav.method, description: t.method.title };

const research = `${repository}/blob/main/docs/research`;

export default function Page() {
  const [checked, ...others] = t.method.notes;
  return (
    <>
      <PageIntro title={t.method.title}>{checked[1]}</PageIntro>
      <div className="band notes">
        {others.map(([title, body]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
        <section>
          <h2>{t.method.review}</h2>
          <p>{t.method.reviewBody}</p>
          <p>
            <External href={`${research}/2026-12-26-link-review.json`}>
              {t.method.reviewLog}
            </External>
            {", "}
            <External href={`${research}/2026-12-26-subject-review.json`}>
              {t.method.subjectLog}
            </External>
            {", "}
            <External href={`${research}/2026-12-26-corrections.json`}>
              {t.method.corrections}
            </External>
          </p>
        </section>
      </div>
    </>
  );
}
