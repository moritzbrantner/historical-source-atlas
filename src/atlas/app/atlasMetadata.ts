import type { Metadata } from 'next';

import { createPageMetadata } from '@/src/site-config/page-metadata';

import { staticAtlasEntityDetails } from '../entities/entity/api/staticEntityData';
import { historicalSources } from '../entities/source/api/staticSourceData';

type SlugPageProps = { params: Promise<{ slug: string }> };

export async function generateEntityMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entity = staticAtlasEntityDetails.find(
    (detail) => detail.entity.slug === slug,
  )?.entity;

  return entity
    ? createPageMetadata({
        title: entity.preferredLabel,
        description: entity.summary ?? entity.description,
      })
    : {};
}

export async function createSourceMetadata(
  params: SlugPageProps['params'],
  formatTitle: (label: string) => string = (label) => label,
): Promise<Metadata> {
  const { slug } = await params;
  const source = historicalSources.find((candidate) => candidate.id === slug);

  return source
    ? createPageMetadata({
        title: formatTitle(source.label),
        description: source.properties.summary,
      })
    : {};
}
