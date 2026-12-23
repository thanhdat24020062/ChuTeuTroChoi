import { statSync } from "node:fs";
import { expect, it } from "vitest";
import {
  bounded,
  spreadLabels,
  scales,
  initialMap,
  labels,
  places,
  project,
  publishedStops,
  readMap,
  stops,
} from "../lib/game-map";
import { outdoorGuides } from "../lib/outdoor-guides";
import geography from "../lib/vietnam-map.json";

it("publishes only sourced, reviewed locations with a real game", () => {
  expect(new Set(places.map((p) => p.region))).toEqual(
    new Set(["Miền Bắc", "Miền Trung", "Miền Nam"]),
  );
  expect(new Set(places.map((p) => p.gameId)).size).toBe(15);
  expect(places.map((p) => p.id)).toEqual(
    expect.arrayContaining(["ha-noi", "hoi-an", "go-thap", "tuy-loan", "ca-mau", "lao-cai"]),
  );
  expect(places.every((p) => p.game.playPath || outdoorGuides[p.game.id])).toBe(true);
  for (const place of places) {
    expect(statSync("public/ke-chuyen/" + place.id + ".mp3").size).toBeGreaterThan(10000);
  }
  const sample = stops[0]!;
  for (const patch of [
    { approved: false },
    { source: "" },
    { locationSource: "" },
    { gameId: "unknown" },
    { lat: 0 },
    { lon: NaN },
    { story: "" },
  ]) {
    expect(publishedStops([{ ...sample, ...patch }])).toEqual([]);
  }
});
it("keeps map labels separate and shows both offshore groups", () => {
  places.forEach((p, i) => {
    const [x, y] = labels[p.id]!;
    expect(x >= 12.25 && x <= 87.75 && y >= 5 && y <= 95).toBe(true);
    for (const other of places.slice(i + 1)) {
      const [u, v] = labels[other.id]!;
      expect(Math.abs(x - u) >= 24.5 || Math.abs(y - v) >= 9.4).toBe(true);
      expect(project(p).y).toBeLessThan(project(other).y);
    }
  });
  expect(geography.rings).toHaveLength(25);
  expect(geography.hoangSa).toHaveLength(7);
  expect(geography.truongSa).toHaveLength(14);
  expect(
    geography.hoangSa.every(([x, y]) => x! >= 342 && x! <= 402 && y! >= 224 && y! <= 272),
  ).toBe(true);
  expect(
    geography.truongSa.every(([x, y]) => x! >= 342 && x! <= 522 && y! >= 387 && y! <= 560),
  ).toBe(true);
});
it("separates labels at each zoom when centred on any stop", () => {
  for (const zoom of scales.slice(1)) {
    for (const center of places.map(project)) {
      const size = 560 / zoom;
      const pins = places.flatMap((p) => {
        const pos = project(p);
        const x = 50 + (100 * (pos.x - bounded(center.x, zoom))) / size;
        const y = 50 + (100 * (pos.y - bounded(center.y, zoom))) / size;
        const [pinX, pinY] = labels[p.id]!;
        return x >= 0 && x <= 100 && y >= 0 && y <= 100 ? [{ x, y, pinX, pinY }] : [];
      });
      spreadLabels(pins, []);
      const separated = pins.every((p, i) =>
        pins
          .slice(i + 1)
          .every((o) => Math.abs(o.pinX - p.pinX) >= 26 || Math.abs(o.pinY - p.pinY) >= 11),
      );
      expect(separated).toBe(true);
    }
  }
});
it("restores zoom, selection and only explicit, valid exploration marks", () => {
  const saved = {
    selected: "hoi-an",
    level: 2,
    x: 250,
    y: 270,
    list: true,
    visited: ["hoi-an", "hoi-an", "hidden"],
  };
  expect(readMap(JSON.stringify(saved))).toEqual({ ...saved, visited: ["hoi-an"] });
  expect(readMap(JSON.stringify({ ...saved, level: 9 }))).toMatchObject({
    level: 0,
    x: 280,
    y: 280,
  });
  expect(readMap(JSON.stringify({ ...saved, visited: null })).visited).toEqual([]);
  expect(readMap(JSON.stringify({ ...saved, selected: "hidden" }))).toMatchObject({
    selected: initialMap.selected,
    visited: ["hoi-an"],
  });
  expect(readMap("oops")).toEqual(initialMap);
  expect(readMap(null)).toEqual(initialMap);
});
