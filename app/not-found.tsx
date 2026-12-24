import Link from 'next/link';

import { routing, withLocalePath } from '@/i18n/routing';

export default function NotFound() {
  return (
    <main className="px-4 py-12">
      <div className="mx-auto max-w-2xl rounded-lg border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">
          Historical Source Atlas
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          The page does not exist.
        </h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-300">
          The address may be misspelled, or the page was moved. You can search
          for all sources in the atlas.
        </p>
        <Link
          href={withLocalePath('/atlas', routing.defaultLocale)}
          className="mt-6 inline-flex min-h-11 items-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-950"
        >
          Open the atlas
        </Link>
      </div>
    </main>
  );
}
