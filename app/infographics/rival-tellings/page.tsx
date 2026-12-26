import type { Metadata } from "next";

import { Infographic } from "../../../components/infographics/frame";
import { RivalTellings } from "../../../components/infographics/rival-tellings";
import { sources, tellings } from "../../../lib/records";
import { t } from "../../../lib/text";

const { title, teaser } = t.infographics.pages["rival-tellings"];
export const metadata: Metadata = { title, description: teaser };

export default function Page() {
  return (
    <Infographic slug="rival-tellings" credits={t.method.notes[0][1]}>
      <RivalTellings
        tellings={tellings}
        labels={Object.fromEntries(sources.map(({ id, label }) => [id, label]))}
      />
    </Infographic>
  );
}
