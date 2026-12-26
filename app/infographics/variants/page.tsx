import type { Metadata } from "next";

import { Infographic } from "../../../components/infographics/frame";
import { VariantReadings } from "../../../components/infographics/variants";
import { variants } from "../../../lib/records";
import { t } from "../../../lib/text";

const { title, teaser } = t.infographics.pages["variants"];
export const metadata: Metadata = { title, description: teaser };

export default function Page() {
  return (
    <Infographic slug="variants" credits={t.variants.credits}>
      <VariantReadings variants={variants} />
    </Infographic>
  );
}
