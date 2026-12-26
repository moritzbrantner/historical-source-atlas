export type Point = readonly [x: number, y: number];

/** Moves dots that lie closer than `gap` apart, so that each can be seen and picked. */
export function spread(dots: readonly Point[], gap: number): Point[] {
  const at = dots.map(([x, y]) => [x, y] as [number, number]);
  for (let round = 0; round < 60; round++) {
    let moved = false;
    for (let i = 0; i < at.length; i++) {
      for (let j = 0; j < i; j++) {
        const [a, b] = [at[i]!, at[j]!];
        const apart = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (apart >= gap - 0.01) continue;
        // Dots on the very same spot need some direction; each pair gets its own.
        const angle = apart > 0.001 ? Math.atan2(a[1] - b[1], a[0] - b[0]) : i * 2.4;
        const push = (gap - apart) / 2;
        const [dx, dy] = [Math.cos(angle) * push, Math.sin(angle) * push];
        a[0] += dx;
        a[1] += dy;
        b[0] -= dx;
        b[1] -= dy;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return at;
}

/** The area around a dot that is nearer to it than to any other, up to a radius. */
export function areaAround(dot: Point, others: readonly Point[], radius: number): Point[] {
  let area: Point[] = Array.from({ length: 24 }, (_, i) => {
    const angle = (i * Math.PI) / 12;
    return [dot[0] + radius * Math.cos(angle), dot[1] + radius * Math.sin(angle)];
  });
  for (const other of others) {
    const [dx, dy] = [other[0] - dot[0], other[1] - dot[1]];
    if ((dx === 0 && dy === 0) || Math.hypot(dx, dy) >= 2 * radius) continue;
    // Positive on the far side of the line halfway between the two dots.
    const beyond = ([x, y]: Point) =>
      (x - (dot[0] + other[0]) / 2) * dx + (y - (dot[1] + other[1]) / 2) * dy;
    area = area.flatMap((corner, i) => {
      const next = area[(i + 1) % area.length]!;
      const [here, there] = [beyond(corner), beyond(next)];
      const kept: Point[] = here <= 0 ? [corner] : [];
      if (here < 0 !== there < 0 && here !== there) {
        const part = here / (here - there);
        kept.push([
          corner[0] + part * (next[0] - corner[0]),
          corner[1] + part * (next[1] - corner[1]),
        ]);
      }
      return kept;
    });
  }
  return area;
}

/** Moves sorted places on a line apart to at least `gap`, as little as possible, within the ends. */
export function apart(places: readonly number[], gap: number, ends: readonly [number, number]) {
  const at = [...places];
  for (let round = 0; round < 200; round++) {
    let moved = false;
    for (let i = 0; i < at.length; i++) {
      at[i] = Math.min(ends[1], Math.max(ends[0], at[i]!));
      if (i === 0) continue;
      const missing = gap - (at[i]! - at[i - 1]!);
      if (missing <= 0.01) continue;
      at[i - 1]! -= missing / 2;
      at[i]! += missing / 2;
      moved = true;
    }
    if (!moved) break;
  }
  return at;
}
