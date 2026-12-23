// node scripts/extract-vietnam.mjs .tanstack/ne10.geojson
// Public domain. Retain geography only, no Natural Earth sovereignty fields.
// https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_countries.geojson
import { readFileSync, writeFileSync } from "node:fs";
const { features } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const vietnam = features.find((f) => f.properties.ADM0_A3 === "VNM");
if (vietnam?.geometry.coordinates.length !== 25) throw Error("Expected Natural Earth v5.1.2, 10m");
const round = (n) => Math.round(n * 10) / 10;
// Equirectangular projection, standard parallel approximately 14.6 degrees.
const project = ([lon, lat]) => [round(12 + (lon - 100) * 30), round((24.5 - lat) * 31)];
const rings = vietnam.geometry.coordinates.map(([ring]) => {
  const points = ring
    .map(project)
    .map((p) => p.join(","))
    .filter((p, i, a) => p !== a[i - 1]);
  return "M" + points.join(" ") + "Z";
});
// Small offshore features use enlarged point symbols. The windows select
// features, not borders. Ranges and additional landmarks are cited on /ban-do.
const islands = features
  .filter((f) => f.properties.ADMIN === "Spratly Islands" || f.properties.ADMIN === "China")
  .flatMap((f) => (f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : []))
  .map(([ring]) => {
    const xy = ring.slice(1);
    return [0, 1].map((i) => xy.reduce((sum, p) => sum + p[i], 0) / xy.length);
  });
const hoangSa = islands.filter(([x, y]) => x > 111 && x < 113 && y > 15.75 && y < 17.25);
const truongSa = islands.filter(([x, y]) => x > 111 && x < 117 && y > 6 && y < 12);
if (hoangSa.length !== 7 || truongSa.length !== 12) throw Error("Check offshore features");
truongSa.push([111 + 55 / 60, 8 + 38 / 60], [114 + 18 / 60, 11 + 25 / 60 + 55 / 3600]);
writeFileSync(
  new URL("../src/lib/vietnam-map.json", import.meta.url),
  JSON.stringify({ rings, hoangSa: hoangSa.map(project), truongSa: truongSa.map(project) }) + "\n",
);
