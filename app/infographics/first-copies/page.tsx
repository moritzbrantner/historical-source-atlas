import type { Metadata } from "next";

import { Infographic } from "../../../components/infographics/frame";
import { FirstCopies } from "../../../components/infographics/first-copies";
import { works } from "../../../lib/records";
import { t } from "../../../lib/text";

const { title, teaser } = t.infographics.pages["first-copies"];
export const metadata: Metadata = { title, description: teaser };

export default function Page() {
  return (
    <Infographic slug="first-copies" credits={t.gap.credits}>
      <FirstCopies works={works} />
    </Infographic>
  );
}
