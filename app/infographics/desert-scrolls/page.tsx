import type { Metadata } from "next";

import { Infographic } from "../../../components/infographics/frame";
import { DesertScrolls } from "../../../components/infographics/desert-scrolls";
import { External } from "../../../components/parts";
import { scrolls } from "../../../lib/records";
import { t } from "../../../lib/text";

const { title, teaser } = t.infographics.pages["desert-scrolls"];
export const metadata: Metadata = { title, description: teaser };

export default function Page() {
  return (
    <Infographic
      slug="desert-scrolls"
      credits={
        <>
          {t.scrolls.credits}{" "}
          <External href="http://dssenglishbible.com/Scrollscurrentstatus.htm">
            {t.scrolls.creditLink}
          </External>
        </>
      }
    >
      <DesertScrolls books={scrolls.books} outside={scrolls.outside} />
    </Infographic>
  );
}
