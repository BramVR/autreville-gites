import { test } from "node:test";
import { gardenWall, wallWidth } from "../src/rear.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { roads, buildings, trees } = JSON.parse(
  readFileSync(new URL("../src/surroundings.json", import.meta.url)),
);
const paths = roads.flatMap(([width, line, kind]) =>
  line.slice(1).map((b, i) => ({ a: line[i], b, kind, r: width / 2 })),
);
function distance([x, z], [ax, az], [bx, bz]) {
  const dx = bx - ax,
    dz = bz - az;
  const t = Math.max(
    0,
    Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)),
  );
  return Math.hypot(x - ax - t * dx, z - az - t * dz);
}
function side([x, z], [ax, az], [bx, bz]) {
  return (x - ax) * (bz - az) - (z - az) * (bx - ax);
}
function clearance(ring, { a, b, r }) {
  let min = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    if (side(a, p, q) * side(b, p, q) < 0 && side(p, a, b) * side(q, a, b) < 0)
      return -r;
    min = Math.min(
      min,
      distance(a, p, q),
      distance(b, p, q),
      distance(p, a, b),
      distance(q, a, b),
    );
  }
  return min - r;
}
test("trunks clear roads and paths, with canopy space along public lanes", () => {
  for (const [x, z, , radius] of trees)
    for (const { a, b, r, kind } of paths) {
      const space = distance([x, z], a, b) - r;
      assert(
        space > (kind === "lane" ? radius : 0.4),
        `Tree at ${x},${z} over ${kind}`,
      );
    }
});
test("road widths clear the farmhouse and mapped outbuildings at the bend", () => {
  const house = [
    [-11.8, -7.72],
    [11.8, -7.72],
    [11.8, 9.28],
    [-11.8, 9.28],
  ];
  const sheds = buildings.filter(([ring]) =>
    ring.some(([x, z]) => x < -22 && x > -35 && z > 25 && z < 36),
  );
  assert(sheds.length >= 2);
  for (const path of paths) {
    if (path.kind !== "entry") assert(clearance(house, path) > 0.3);
    for (const [ring] of buildings)
      assert(
        clearance(ring, path) > 0.2,
        `Road intersects footprint at ${ring[0]}`,
      );
    for (const [ring] of sheds) assert(clearance(ring, path) > 1);
  }
  const junction = paths.filter(({ a, b }) =>
    [a, b].some(([x, z]) => Math.hypot(x + 16, z - 17) < 1.5),
  );
  assert.equal(junction.filter(({ kind }) => kind === "lane").length, 3);
});

test("the garden wall follows the verge clear of the lane and paths", () => {
  const edge = gardenWall.map(([x, , z]) => [x, z]);
  for (let i = 1; i < edge.length; i++) {
    for (const path of paths)
      assert(clearance([edge[i - 1], edge[i]], path) > wallWidth / 2);
  }
});
