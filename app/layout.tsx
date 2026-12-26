import { showcaseThemeScript } from "@moritzbrantner/ui/server";
import type { Metadata } from "next";
import { Alegreya, Alegreya_Sans } from "next/font/google";
import type { ReactNode } from "react";

import { SiteFrame } from "../components/site-frame";
import { language, t } from "../lib/text";
import "./globals.css";

const serif = Alegreya({ subsets: ["latin", "latin-ext", "greek"], variable: "--font-serif" });
const sans = Alegreya_Sans({
  subsets: ["latin", "latin-ext", "greek"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: { default: t.site, template: `%s | ${t.site}` },
  description: t.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={language}
      className={`dark ${serif.variable} ${sans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: showcaseThemeScript }} />
      </head>
      <body>
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
