import type { LinkRecord, LinkType } from "./records";

/** Colour group of a link: disagreement, something shared, or likeness only. */
export function linkGroup(type: LinkType): 1 | 2 | 3 {
  if (type === "contradicts") return 1;
  const alike: LinkType[] = ["same-genre", "same-way-of-survival", "same-journey", "same-method"];
  return alike.includes(type) ? 3 : 2;
}
export const linkColour = (link: Pick<LinkRecord, "type">) => `var(--c${linkGroup(link.type)})`;

/** A label short enough to stand beside its dot. */
export function shortLabel(label: string): string {
  const name = label
    .replace(/\s*\(.*$/, "")
    .replace(/^The /, "")
    .replace(/^(Rylands Papyrus P52|Diamond Sutra|Edicts of Ashoka).*/, "$1");
  return name.length > 27 ? `${name.slice(0, 26).trim()}…` : name;
}
