'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';

import { hasLocale, routing, withLocalePath } from '@/i18n/routing';

type AtlasLinkProps = Omit<ComponentProps<typeof NextLink>, 'href'> & {
  href: string;
};

/** Links to an atlas path such as `/atlas/persons/x` in the current language. */
export function AtlasLink({ href, ...props }: AtlasLinkProps) {
  const locale = usePathname()?.split('/')[1] ?? '';

  return (
    <NextLink
      {...props}
      href={withLocalePath(
        href,
        hasLocale(locale) ? locale : routing.defaultLocale,
      )}
    />
  );
}
