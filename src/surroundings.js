import * as T from "three";
import { kit, gravel, lightMode } from "./build.js";
import data from "./surroundings.json";
import { axis } from "./site.json";

// Reuse the terrain triangles under a road mask. A separate raised ribbon
// intersected the hillside on bends. Each UV cell spans one terrain interval.
export function lanes(root, terrain) {
  const mask = document.createElement("canvas");
  mask.width = mask.height = lightMode ? 1024 : 2048;
  const ctx = mask.getContext("2d");
  const count = axis.length - 1,
    scale = mask.width / count;
  const breaks = [0, axis.indexOf(-40), axis.indexOf(40), count];
  ctx.lineJoin = "round";
  const colors = { lane: "#999591", track: "#af9e87", entry: "#c0ad92" };
  for (let col = 0; col < 3; col++)
    for (let row = 0; row < 3; row++) {
      const i = breaks[col],
        j = breaks[row];
      const dx = scale / (axis[i + 1] - axis[i]),
        dz = scale / (axis[j + 1] - axis[j]);
      ctx.save();
      ctx.beginPath();
      ctx.rect(
        Math.round(i * scale),
        Math.round(j * scale),
        Math.round(breaks[col + 1] * scale) - Math.round(i * scale),
        Math.round(breaks[row + 1] * scale) - Math.round(j * scale),
      );
      ctx.clip();
      ctx.setTransform(
        dx,
        0,
        0,
        dz,
        i * scale - axis[i] * dx,
        j * scale - axis[j] * dz,
      );
      for (const [width, points, kind] of data.roads) {
        ctx.lineWidth = width;
        ctx.lineCap = kind === "entry" ? "butt" : "round";
        ctx.strokeStyle = colors[kind];
        ctx.beginPath();
        for (const [x, z] of points) ctx.lineTo(x, z);
        ctx.stroke();
      }
      ctx.restore();
    }
  const road = gravel.clone();
  road.color.setRGB(0.91, 0.93, 0.95);
  road.map = new T.CanvasTexture(mask);
  road.map.colorSpace = T.SRGBColorSpace;
  road.map.channel = 1;
  road.map.anisotropy = 4;
  road.alphaTest = 0.46;
  road.polygonOffset = true;
  road.polygonOffsetFactor = -1;
  road.polygonOffsetUnits = -1;
  const mesh = new T.Mesh(terrain, road);
  mesh.receiveShadow = true;
  root.add(mesh);
}

function buildings(root, ground) {
  const { face, finish } = kit(root);
  const tiles = [0xa96e52, 0x848078, 0x777e81, 0xa57462, 0x835e53];
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  for (const [ring, top, rise, kind] of data.buildings) {
    const points = ring.map(([x, z]) => new T.Vector2(x, z));
    const base = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1;
    const eaves = top - rise;
    const next = (i) => points[(i + 1) % points.length];
    const vertex = (p, y) => [p.x, y, p.y];
    const wall = kind === 0 ? 0xc0ad8e : 0xa79d89;
    for (const [i, p] of points.entries()) {
      const q = next(i);
      face(
        wall,
        [vertex(p, base), vertex(q, base), vertex(q, eaves), vertex(p, eaves)],
        uv,
      );
    }
    // Preserve concave footprints. Only simple four-sided blocks get a ridge.
    if (points.length === 4 && rise > 0) {
      if (points[0].distanceTo(points[1]) > points[1].distanceTo(points[2]))
        points.push(points.shift());
      const [a, b, c, d] = points;
      const left = vertex(a.clone().lerp(b, 0.5), top),
        right = vertex(c.clone().lerp(d, 0.5), top);
      for (const [p, q, peak] of [
        [a, b, left],
        [c, d, right],
      ])
        face(wall, [vertex(p, eaves), vertex(q, eaves), peak], uv.slice(0, 3));
      face(tiles[kind], [vertex(a, eaves), left, right, vertex(d, eaves)], uv);
      face(tiles[kind], [vertex(b, eaves), left, right, vertex(c, eaves)], uv);
    } else {
      for (const tri of T.ShapeUtils.triangulateShape(points, []))
        face(
          tiles[kind],
          tri.map((i) => vertex(points[i], eaves)),
          uv.slice(0, 3),
        );
    }
  }
  finish(false);
}

// A shared faceted crown and a few branches per distant canopy. Keep these
// out of the expensive near-field shadow pass and update tint with the season.
export function neighbours(root, ground) {
  buildings(root, ground);
  const branches = kit(root);
  const far = data.trees.filter(([x, z]) => Math.hypot(x, z) > 39);
  const leaves = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshLambertMaterial({ flatShading: true }),
    far.length * 2,
  );
  const pivot = new T.Object3D();
  for (const [i, [x, z, h, r]] of far.entries()) {
    const y = ground(x, z);
    branches.beam(
      0x655643,
      [x, y - 0.65, z],
      [x, y + 0.79 * h, z],
      0.024 * h,
      0.048,
      5,
    );
    for (const sign of [-1, 1]) {
      const angle = i * 2.39 + sign,
        offset = sign * r * 0.25;
      branches.beam(
        0x655643,
        [x, y + 0.32 * h, z],
        [x + 2.55 * offset, y + 0.68 * h, z + offset],
        0.012 * h,
        0.028,
        3,
      );
      pivot.position.set(
        x + offset,
        y + h * (sign > 0 ? 0.69 : 0.58),
        z + offset * 0.67,
      );
      pivot.scale.set(0.84 * r, h * (sign > 0 ? 0.34 : 0.32), 0.91 * r);
      pivot.rotation.set(0.16, angle, 0.09 * sign);
      pivot.updateMatrix();
      const id = i * 2 + (sign > 0 ? 1 : 0);
      leaves.setMatrixAt(id, pivot.matrix);
      leaves.setColorAt(
        id,
        new T.Color().setHSL(
          0.212 + 0.03 * Math.sin(angle),
          0.33,
          0.27 + 0.075 * Math.cos(angle),
        ),
      );
    }
  }
  branches.finish(false);
  root.add(leaves);
  return (cover, fall) => {
    leaves.visible = cover > 0.025;
    leaves.material.color.setRGB(
      1 + 0.96 * fall,
      1 - 0.28 * fall,
      1 - 0.46 * fall,
    );
  };
}
