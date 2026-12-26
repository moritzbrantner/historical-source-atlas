import type { Metadata } from "next";

import { Connections } from "../../components/connections";
import { edges, nodes } from "../../lib/atlas";
import { t } from "../../lib/text";

export const metadata: Metadata = {
  title: t.nav.connections,
  description: t.connections.lead,
};

export default function Page() {
  return <Connections nodes={Object.fromEntries(nodes)} edges={edges} />;
}
