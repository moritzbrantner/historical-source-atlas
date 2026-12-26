import Link from "next/link";

import { PageIntro } from "../../../components/parts";
import { moved } from "../../../lib/moved";
import { t } from "../../../lib/text";
import nextConfig from "../../../next.config";

export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.keys(moved).map((path) => ({ path: path ? path.split("/") : [] }));
export const metadata = { title: t.notFound.moved, robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ path?: string[] }> }) {
  const to = moved[(await params).path?.join("/") ?? ""]!;
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${nextConfig.basePath}${to}`} />
      <PageIntro title={t.notFound.moved}>
        <Link href={to}>{t.notFound.newAddress}</Link>
      </PageIntro>
    </>
  );
}
