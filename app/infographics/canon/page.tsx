import type { Metadata } from "next";

import { Infographic } from "../../../components/infographics/frame";
import { CanonLists } from "../../../components/infographics/canon";
import { canon } from "../../../lib/records";
import { t } from "../../../lib/text";

const { title, teaser } = t.infographics.pages["canon"];
export const metadata: Metadata = { title, description: teaser };

export default function Page() {
  return (
    <Infographic slug="canon" credits={t.canon.credits}>
      <CanonLists canon={canon} />
    </Infographic>
  );
}
