import type { MetadataRoute } from 'next';

import { routing, withLocalePath } from '@/i18n/routing';
import { getEntityPath } from '@/src/atlas/app/entityRouting';
import { getSourcePath } from '@/src/atlas/app/routing';
import { staticAtlasEntityDetails } from '@/src/atlas/entities/entity/api/staticEntityData';
import { historicalSources } from '@/src/atlas/entities/source/api/staticSourceData';
import { getPublicSiteConfig } from '@/src/site-config/service';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteUrl } = await getPublicSiteConfig();
  const paths = [
    '/atlas',
    '/atlas/about',
    ...historicalSources.map((source) => getSourcePath(source.id)),
    ...staticAtlasEntityDetails.map((detail) =>
      getEntityPath({
        agentKind:
          detail.typed?.type === 'agent' ? detail.typed.agentKind : undefined,
        slug: detail.entity.slug,
        type: detail.entity.type,
      }),
    ),
  ];

  return routing.locales.flatMap((locale) =>
    paths.map((path) => ({ url: `${siteUrl}${withLocalePath(path, locale)}` })),
  );
}
