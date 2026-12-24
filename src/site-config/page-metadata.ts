import type { Metadata } from 'next';

import { getPublicSiteConfig } from '@/src/site-config/service';

const socialCard = { height: 630, url: '/social-card.png', width: 1200 };

/** Title, description, and link preview for one page. */
export async function createPageMetadata({
  description,
  title,
}: {
  description?: string | null;
  title: string;
}): Promise<Metadata> {
  const { seo } = await getPublicSiteConfig();
  const pageDescription = description || seo.defaultDescription;

  return {
    title,
    description: pageDescription,
    openGraph: {
      title,
      description: pageDescription,
      images: [seo.defaultOgImage || socialCard],
    },
    twitter: { card: 'summary_large_image' },
  };
}
