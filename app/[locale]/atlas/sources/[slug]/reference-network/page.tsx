import { routing } from '@/i18n/routing';
import { createSourceMetadata } from '@/src/atlas/app/atlasMetadata';
import { SourceToolRoute } from '@/src/atlas/app/SourceRoute';
import { historicalSources } from '@/src/atlas/entities/source/api/staticSourceData';
import { resolveLocale } from '@/src/server/page-guards';

export function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return createSourceMetadata(params, (label) => `${label}: references`);
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    historicalSources.map((source) => ({ locale, slug: source.id })),
  );
}

export default async function LocalizedAtlasSourceReferenceNetworkPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  resolveLocale(rawLocale);

  return <SourceToolRoute sourceId={slug} tool="reference-network" />;
}
