import { expect, test } from "bun:test";

import { type Point, apart, areaAround, cluster, spread } from "../../lib/dots";

test("dots on one spot come apart, lone dots stay", () => {
  const dots = spread(
    [
      [10, 10],
      [10, 10],
      [12, 10],
      [200, 50],
    ],
    9,
  );
  expect(dots[3]).toEqual([200, 50]);
  for (const [i, a] of dots.entries()) {
    for (const b of dots.slice(0, i)) {
      expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(8.5);
    }
  }
});

test("an area ends halfway to the neighbour", () => {
  const dots: Point[] = [
    [0, 0],
    [8, 0],
  ];
  const [left, right] = dots.map((dot) => areaAround(dot, dots, 14));
  expect(Math.max(...left!.map(([x]) => x))).toBeCloseTo(4);
  expect(Math.min(...right!.map(([x]) => x))).toBeCloseTo(4);
  expect(Math.min(...left!.map(([x]) => x))).toBeCloseTo(-14);
});

test("names on a line come apart, keep their order and stay within the ends", () => {
  const places = apart([0, 1, 2, 90, 100], 10, [0, 100]);
  for (const [i, place] of places.entries()) {
    expect(place).toBeGreaterThanOrEqual(-0.5);
    expect(place).toBeLessThanOrEqual(100.5);
    if (i) expect(place - places[i - 1]!).toBeGreaterThan(9);
  }
});

test("dots that would cover each other become one, and none is lost", () => {
  const places: Point[] = [
    [10, 10],
    [10, 10],
    [16, 10],
    [200, 50],
  ];
  const joined = cluster(places.map((at, member) => ({ at, member })));
  expect(joined.map(({ members }) => members.toSorted())).toEqual([[0, 1, 2], [3]]);
  expect(joined[0]!.at[0]).toBeCloseTo(12);
  expect(joined[1]!.at).toEqual([200, 50]);
});
