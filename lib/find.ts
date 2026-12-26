export type Named = { id: string; label: string; also?: readonly string[] };

/** The record a visitor most likely means: the full name first, then the start, then any part. */
export function findNamed<T extends Named>(records: readonly T[], text: string): T | undefined {
  const wanted = text.trim().toLowerCase();
  if (!wanted) return undefined;
  const fits = (test: (name: string) => boolean) => {
    const byName = records.find(({ label }) => test(label.toLowerCase()));
    return byName ?? records.find(({ also }) => also?.some((name) => test(name.toLowerCase())));
  };
  return (
    fits((name) => name === wanted) ??
    fits((name) => name.startsWith(wanted)) ??
    fits((name) => name.includes(wanted))
  );
}
