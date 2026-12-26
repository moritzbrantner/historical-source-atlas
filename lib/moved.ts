/** The sources of the first version, whose pages stood under /en/atlas/sources/. */
const firstSources = [
  "amarna-letters",
  "antikythera-mechanism",
  "behistun-inscription",
  "codex-sinaiticus",
  "dead-sea-scrolls",
  "derveni-papyrus",
  "herculaneum-papyri",
  "nag-hammadi-codices",
  "oxyrhynchus-papyri",
  "rosetta-stone",
  "stele-hammurabi",
  "vindolanda-tablets",
];

/** Old address → new address. Static hosting cannot redirect, so each old one is a small page. */
export const moved: Record<string, string> = Object.fromEntries([
  ["", "/"],
  ["atlas", "/"],
  ...firstSources.map((id) => [`atlas/sources/${id}`, `/sources/${id}/`]),
]);
