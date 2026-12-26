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

export type Cluster<T> = { at: Point; members: T[]; radius: number };

/** Dots grow with their number, but slower. */
const radiusOf = (count: number) => (count === 1 ? 5 : Math.min(24, 8 + 1.6 * Math.sqrt(count)));

/** Joins dots that would cover each other into one larger dot in their middle. */
export function cluster<T>(dots: readonly { at: Point; member: T }[], gap = 2): Cluster<T>[] {
  const spots = new Map<string, Cluster<T>>();
  for (const { at, member } of dots) {
    const key = at.map(Math.round).join(" ");
    const spot = spots.get(key);
    if (spot) spot.members.push(member);
    else spots.set(key, { at, members: [member], radius: 0 });
  }
  const joined = [...spots.values()];
  for (const spot of joined) spot.radius = radiusOf(spot.members.length);
  for (;;) {
    let nearest: [number, number] | undefined;
    let least = 0;
    for (let i = 0; i < joined.length; i++) {
      for (let j = 0; j < i; j++) {
        const [a, b] = [joined[i]!, joined[j]!];
        const room = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) - a.radius - b.radius - gap;
        if (room < least) [least, nearest] = [room, [i, j]];
      }
    }
    if (!nearest) return joined;
    const [a, b] = [joined[nearest[0]]!, joined[nearest[1]]!];
    const [m, n] = [a.members.length, b.members.length];
    const between = (axis: 0 | 1) => (a.at[axis] * m + b.at[axis] * n) / (m + n);
    b.at = [between(0), between(1)];
    b.members.push(...a.members);
    b.radius = radiusOf(m + n);
    joined.splice(nearest[0], 1);
  }
}

type Box = readonly [left: number, top: number, right: number, bottom: number];

export type NamePlace = { x: number; y: number; textAnchor: "start" | "end" };

/** Where the name of each dot fits without covering another name or dot; null where it does not. */
export function placeNames(
  dots: readonly { at: Point; radius: number; name: string }[],
  width: number,
  height: number,
): (NamePlace | null)[] {
  const taken: Box[] = dots.map(({ at: [x, y], radius: r }) => [x - r, y - r, x + r, y + r]);
  return dots.map(({ at: [x, y], radius, name }) => {
    const length = name.length * 7.2;
    const gap = radius + 4;
    const before = x + gap + length + 4 > width;
    const left = before ? x - length - gap : x + gap;
    for (const shift of [5, 20, -10, 35, -25]) {
      const box: Box = [left, y + shift - 12, left + length, y + shift + 3];
      const free =
        left >= 0 &&
        box[1] >= 0 &&
        box[3] <= height &&
        taken.every(
          (other) =>
            box[0] >= other[2] || box[2] <= other[0] || box[1] >= other[3] || box[3] <= other[1],
        );
      if (!free) continue;
      taken.push(box);
      return before
        ? { x: x - gap, y: y + shift, textAnchor: "end" }
        : { x: left, y: y + shift, textAnchor: "start" };
    }
    return null;
  });
}
