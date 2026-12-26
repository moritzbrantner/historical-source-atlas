import { expect, test } from "bun:test";

import { events, screens } from "../journeys/model";
import { name, planJourneys } from "../journeys/plan";

test("the journeys reach every screen, use every action and stay few", () => {
  const { journeys, pairs } = planJourneys();
  const covered = [...pairs].map((pair) => pair.split(" | ") as [string, string]);
  const paths = new Set(covered.map(([address]) => address.split("?")[0]!));
  expect([...paths].sort()).toEqual(Object.keys(screens).sort());
  expect(new Set(covered.map(([, action]) => action))).toEqual(new Set(events.map(name)));
  expect(journeys.length).toBeLessThan(12);
});
