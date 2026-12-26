import type { Metadata } from "next";
import Link from "next/link";

import { PageIntro } from "../components/parts";
import { t } from "../lib/text";

export const metadata: Metadata = { title: t.notFound.title };

export default function NotFound() {
  return (
    <>
      <PageIntro title={t.notFound.title}>{t.notFound.body}</PageIntro>
      <p className="band">
        <Link href="/">{t.notFound.home}</Link>
      </p>
    </>
  );
}
