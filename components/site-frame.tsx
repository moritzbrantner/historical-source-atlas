"use client";

import { useShowcaseTheme } from "@moritzbrantner/ui/components/shell/showcase-shell";
import { ThemeModeSwitch } from "@moritzbrantner/ui/components/stable/theme-mode-switch";
import { showcaseThemeStorageKey } from "@moritzbrantner/ui/server";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { repository } from "../lib/site";
import { t } from "../lib/text";
import { TipLayer } from "./parts";

const pages = [
  { label: t.nav.web, href: "/" },
  { label: t.nav.sources, href: "/sources/" },
  { label: t.nav.subjects, href: "/people-and-places/" },
  { label: t.nav.connections, href: "/connections/" },
  { label: t.nav.infographics, href: "/infographics/" },
  { label: t.nav.method, href: "/method/" },
];

function setTheme(mode: "light" | "dark") {
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.style.colorScheme = mode;
  try {
    localStorage.setItem(showcaseThemeStorageKey, mode);
  } catch {
    // Private windows may refuse storage; the choice then lasts for this page.
  }
}

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mode = useShowcaseTheme();
  return (
    <>
      <a href="#content" className="skip">
        {t.nav.skip}
      </a>
      <header className="site-header">
        <Link href="/" className="site-name">
          {t.site}
        </Link>
        <nav aria-label={t.nav.main}>
          {pages.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={
                pathname === href
                  ? "page"
                  : href !== "/" && pathname.startsWith(href)
                    ? "true"
                    : undefined
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        <ThemeModeSwitch
          aria-label={t.theme.label}
          mode={mode}
          onModeChange={setTheme}
          lightLabel={t.theme.light}
          darkLabel={t.theme.dark}
        />
      </header>
      <main id="content" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <p>{t.nav.footer}</p>
        <p>
          <a href={`${repository}/issues/new`}>{t.nav.report}</a>
          <a href={repository}>{t.nav.code}</a>
        </p>
      </footer>
      <TipLayer />
    </>
  );
}
