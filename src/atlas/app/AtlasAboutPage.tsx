import {
  PageContent,
  PageDescription,
  PageHeader,
  PageShell,
  PageTitle,
  Surface,
  SurfaceContent,
  SurfaceHeader,
  SurfaceTitle,
} from '@moritzbrantner/ui/shell';

import { historicalSources } from '../entities/source/api/staticSourceData';
import { sourceKindLabels } from '../entities/source/model/sourceConstants';
import { AtlasLink } from './AtlasLink';
import { getSourcePath } from './routing';

const linkClassName =
  'font-semibold text-teal-700 underline underline-offset-4 hover:text-teal-900 dark:text-teal-300 dark:hover:text-teal-100';

export function AtlasAboutPage() {
  return (
    <PageShell maxWidth="wide">
      <PageHeader>
        <PageTitle>About the atlas</PageTitle>
        <PageDescription>
          The atlas shows where well-known historical sources were found, when
          they were made, and which works cite them. It is a small, hand-picked
          set, not a complete catalogue.
        </PageDescription>
      </PageHeader>
      <PageContent className="grid items-start gap-4 lg:grid-cols-2">
        <Surface>
          <SurfaceHeader>
            <SurfaceTitle>Sources in the atlas</SurfaceTitle>
          </SurfaceHeader>
          <SurfaceContent>
            <ul className="grid divide-y divide-slate-200 dark:divide-zinc-800">
              {historicalSources.map((source) => (
                <li className="grid gap-1 py-3" key={source.id}>
                  <AtlasLink
                    className={linkClassName}
                    href={getSourcePath(source.id)}
                  >
                    {source.label}
                  </AtlasLink>
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    {sourceKindLabels[source.properties.kind]},{' '}
                    {source.properties.location}, {source.properties.period}
                  </span>
                </li>
              ))}
            </ul>
          </SurfaceContent>
        </Surface>
        <div className="grid gap-4">
          <Surface>
            <SurfaceHeader>
              <SurfaceTitle>How to find a source</SurfaceTitle>
            </SurfaceHeader>
            <SurfaceContent>
              <ul className="grid list-disc gap-2 pl-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                <li>
                  On the{' '}
                  <AtlasLink className={linkClassName} href="/atlas">
                    atlas page
                  </AtlasLink>
                  , search by name, place, or material.
                </li>
                <li>
                  Move the timeline handles to limit the years. The timeline can
                  use the year a source was found or the year it was made.
                </li>
                <li>
                  Choose a point on the map or a name in the list, then open its
                  source page for the location, the citations, and a comparison
                  with another source.
                </li>
              </ul>
            </SurfaceContent>
          </Surface>
          <Surface>
            <SurfaceHeader>
              <SurfaceTitle>Text excerpts and code</SurfaceTitle>
            </SurfaceHeader>
            <SurfaceContent className="grid gap-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              <p>
                Highlighted excerpts on source pages are representative English
                text that shows how evidence is marked. Do not quote them as an
                edition.
              </p>
              <p>
                The code and the data are on{' '}
                <a
                  className={linkClassName}
                  href="https://github.com/moritzbrantner/historical-source-atlas"
                >
                  GitHub
                </a>
                .
              </p>
            </SurfaceContent>
          </Surface>
        </div>
      </PageContent>
    </PageShell>
  );
}
