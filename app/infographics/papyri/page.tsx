import type { Metadata } from "next";

import { Infographic } from "../../../components/infographics/frame";
import { PapyrusCoverage } from "../../../components/infographics/papyri";
import { External } from "../../../components/parts";
import { papyri } from "../../../lib/records";
import { t } from "../../../lib/text";

const { title, teaser } = t.infographics.pages["papyri"];
export const metadata: Metadata = { title, description: teaser };

export default function Page() {
  return (
    <Infographic
      slug="papyri"
      credits={
        <>
          {t.papyri.credits}{" "}
          <External href="https://ntvmr.uni-muenster.de/liste">{t.papyri.registerLink}</External>
        </>
      }
    >
      <PapyrusCoverage data={papyri} />
    </Infographic>
  );
}
