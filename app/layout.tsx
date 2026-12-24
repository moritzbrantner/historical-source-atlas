import type { Metadata } from 'next';

import { AppHydrationMarker } from '@/components/app-hydration-marker';
import { AppServiceWorker } from '@/components/app-service-worker';
import { DocumentBootstrap } from '@/components/document-bootstrap';
import { AppSettingsProvider } from '@/src/settings/provider';
import { isGithubPagesBuild } from '@/src/runtime/build-target';
import { loadDocumentContext } from '@/src/runtime/document-context';
import { createPageMetadata } from '@/src/site-config/page-metadata';
import { getPublicSiteConfig } from '@/src/site-config/service';

import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const { seo, siteUrl } = await getPublicSiteConfig();

  return {
    ...(await createPageMetadata({ title: seo.defaultTitle })),
    metadataBase: new URL(siteUrl),
    title: {
      default: seo.defaultTitle,
      template: `%s${seo.titleSuffix}`,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const documentContext = await loadDocumentContext();

  return (
    <html
      lang="en"
      className={documentContext.theme}
      data-background={documentContext.settings.background}
      data-density={
        documentContext.settings.compactSpacing ? 'compact' : 'comfortable'
      }
      data-motion={documentContext.settings.reducedMotion ? 'reduced' : 'full'}
      data-hotkey-hints={
        documentContext.settings.showHotkeyHints ? 'visible' : 'hidden'
      }
      suppressHydrationWarning
    >
      <body className="antialiased">
        <DocumentBootstrap />
        <AppHydrationMarker />
        {/* It only caches the profile blog editor, which Pages does not have. */}
        {isGithubPagesBuild ? null : <AppServiceWorker />}
        <AppSettingsProvider initialSettings={documentContext.settings}>
          {children}
        </AppSettingsProvider>
      </body>
    </html>
  );
}
