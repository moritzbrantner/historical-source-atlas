import type { Metadata } from "next";

import { Infographic } from "../../../components/infographics/frame";
import { MedievalPile } from "../../../components/infographics/medieval-pile";
import { External } from "../../../components/parts";
import { centuries } from "../../../lib/records";
import { t } from "../../../lib/text";

const { title, teaser } = t.infographics.pages["medieval-pile"];
export const metadata: Metadata = { title, description: teaser };

export default function Page() {
  return (
    <Infographic
      slug="medieval-pile"
      credits={
        <>
          {t.pile.credits} <External href={centuries.source.url}>{t.pile.creditLink}</External>
        </>
      }
    >
      <MedievalPile centuries={centuries.centuries} />
    </Infographic>
  );
}
