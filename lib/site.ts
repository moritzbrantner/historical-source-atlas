export const repository = "https://github.com/moritzbrantner/historical-source-atlas";

export const infographicSlugs = [
  "rival-tellings",
  "first-copies",
  "papyri",
  "medieval-pile",
  "desert-scrolls",
  "variants",
  "canon",
] as const;
export type InfographicSlug = (typeof infographicSlugs)[number];

export const sourceHref = (id: string) => `/sources/${id}/`;
export const subjectHref = (id: string) => `/people-and-places/${id}/`;
export const recordHref = ({ id, kind }: { id: string; kind: string }) =>
  kind === "source" ? sourceHref(id) : subjectHref(id);
export const infographicHref = (slug: InfographicSlug) => `/infographics/${slug}/`;

export function host(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}
