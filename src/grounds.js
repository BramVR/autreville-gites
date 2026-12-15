import * as T from "three";
import { kit, random, grass, texture, lightMode, V } from "./build.js";
import data from "./site.json";
import { gardenWall, wallWidth } from "./rear.js";
import surroundings from "./surroundings.json";
import { lanes, neighbours } from "./surroundings.js";
const { axis, local } = data;
const size = axis.length;
function cell(x) {
  const u = T.MathUtils.clamp(x, axis[0], axis[size - 1] - 0.001);
  return (
    (size - 1) / 2 +
    T.MathUtils.clamp(u, -40, 40) +
    (Math.sign(u) * Math.max(0, Math.abs(u) - 40)) / 4
  );
}
export function ground(x, z) {
  const u = cell(x),
    v = cell(z),
    a = Math.floor(u),
    b = Math.floor(v),
    i = b * size + a;
  const f = (j) => T.MathUtils.lerp(local[j], local[j + 1], u - a);
  const h = T.MathUtils.lerp(f(i), f(i + size), v - b) / 100;
  if (x < -10.2 && z < -5.8) return h;
  if (x >= -10.2 && x < -3 && z >= -9 && z <= -5) return 0.82;
  if (x >= -3 && x <= (z >= -9 ? 6 : 4) && z >= -14 && z <= -5) return 0.46;
  if (Math.abs(x + 6.6) < 2.7 && Math.abs(z - 11.58) < 2.28) return 0.65;
  if (x > 11.4 && x < 20.5 && z > -4.7 && z < 7.7) return 0.075;
  const base = 0.46 - 0.048 * x;
  return T.MathUtils.lerp(
    base,
    h,
    T.MathUtils.smoothstep(
      Math.max(Math.abs(x) - 11, Math.abs(z - 2) - 8),
      0,
      8,
    ),
  );
}
export function landscape(root) {
  const { beam, finish } = kit(root);
  const m = grass.clone();
  m.name = "meadow";
  m.vertexColors = true;
  const g = new T.PlaneGeometry(1, 1, size - 1, size - 1);
  g.setAttribute("uv1", g.attributes.uv.clone());
  const p = g.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = axis[i % size],
      z = axis[Math.floor(i / size)];
    p.setXYZ(i, x, ground(x, z), z);
    const variation =
      0.95 +
      0.06 * Math.sin(x * 0.17 + Math.sin(z * 0.33)) +
      0.085 * Math.cos(z * 0.12 + x * 0.047) +
      0.085 * random();
    // Coarse ground-cover samples distinguish pale farmyards from pasture.
    const tone = data.tone[i],
      yard = Math.max(0, tone - 1) / 6;
    const value = variation * (1 + Math.min(tone, 1) * 0.105);
    colors.push(
      value * (0.87 + yard * 1.72),
      value * (1.04 + yard * 0.34),
      value * (0.83 + yard * 2.85),
    );
    g.attributes.uv.setXY(i, x / 5, z / 5);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  let lawn = new T.Mesh(g, m);
  lawn.receiveShadow = true;
  root.add(lawn);
  const road = lanes(root, g);
  const distant = neighbours(root, ground);
  for (let x = 14; x < 26; x += 1.84) {
    for (let h of [0.39, 0.94])
      beam(
        0x847259,
        [x, ground(x, -7) + h, -7],
        [x + 1.84, ground(x + 1.84, -7) + h, -7],
        0.047,
      );
    beam(0x6a563d, [x, ground(x, -7), -7], [x, ground(x, -7) + 1.2, -7], 0.067);
  }
  finish();
  const foliage = vegetation(root);
  return (date, winter) => {
    if (winter) road.color.setRGB(1.09, 1.22, 1.35);
    else road.color.setRGB(0.91, 0.93, 0.95);
    // Stage spring leaf-out and autumn colour on the same calendar each year.
    const d =
      (Date.parse("2025-" + date.slice(5)) - Date.UTC(2025, 0, 1)) / 86400000;
    const leafOut = T.MathUtils.smoothstep(d, 77, 132);
    const fall = T.MathUtils.smoothstep(d, 264, 298);
    const cover = leafOut * (1 - T.MathUtils.smoothstep(d, 279, 327));
    const tint = new T.Color(0xd0bb90)
      .lerp(new T.Color(0xc2ec99), cover)
      .lerp(new T.Color(0xffcf84), fall * cover);
    m.color.copy(tint).multiplyScalar(1.33);
    distant(cover, fall);
    foliage(cover, fall, T.MathUtils.smoothstep(d, 105, 159), winter);
    return cover;
  };
}
function vegetation(root) {
  const { beam, finish } = kit(root);
  // Draw a leafy twig once, then orient overlapping sprays along the branches.
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  for (let j = 0; j < 390; j++) {
    const a = random() * Math.PI * 2,
      r = 112 * Math.sqrt(random()),
      x = 128 + r * Math.sin(a),
      y = 128 + r * Math.cos(a);
    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      2 + random() * 4,
      5 + random() * 8,
      a + random(),
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = "hsl(0 0% " + (58 + random() * 42) + "%)";
    ctx.fill();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const leaf = new T.MeshLambertMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.43,
    vertexColors: true,
  });
  let hedgeHeight;
  const pos = [],
    norm = [],
    uv = [],
    cols = [],
    index = [];
  function spray(x, y, z, r, color) {
    const n = V(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
      u = V(n.z, 0, -n.x).normalize().multiplyScalar(r),
      v = V().crossVectors(n, u);
    const j = pos.length / 3;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      pos.push(
        x + a * u.x + b * v.x,
        y + a * u.y + b * v.y,
        z + a * u.z + b * v.z,
      );
      norm.push(n.x * 0.4, 0.88, n.z * 0.4);
      uv.push((a + 1) * 0.5, (b + 1) * 0.5);
      cols.push(color.r, color.g, color.b);
    }
    index.push(j, j + 1, j + 2, j, j + 2, j + 3);
  }
  function crown(x, y, z, r, hue, count) {
    for (let i = 0; i < count; i++) {
      const a = random() * 6.28,
        k = Math.sqrt(random()),
        dy = random() * 2 - 1,
        s = Math.sqrt(1 - dy * dy) * k;
      const c = new T.Color().setHSL(
        hue + random() * 0.048,
        0.31 + random() * 0.25,
        0.26 + dy * 0.084 + random() * 0.16,
      );
      hedgeHeight?.push(dy);
      spray(
        x + Math.cos(a) * r * s,
        y + r * dy * 0.88,
        z + Math.sin(a) * r * s,
        r * (0.17 + random() * 0.22),
        c,
      );
    }
  }
  function tree(x, z, h, r) {
    const y = ground(x, z),
      hue = 0.171 + random() * 0.057,
      bark = h > 12 && z > 10 ? 0xb7ad94 : 0x594737;
    beam(
      bark,
      [x, y - 0.35, z],
      [x + 0.09, y + h * 0.78, z - 0.17],
      h * 0.017,
      0.04,
    );
    for (let i = 0; i < 8; i++) {
      let a = i * 2.39,
        rad = r * (0.36 + random() * 0.44),
        bx = x + rad * Math.sin(a),
        bz = z + rad * Math.cos(a),
        by = y + h * (0.51 + i * 0.044);
      beam(
        bark,
        [x, y + h * (0.23 + i * 0.047), z],
        [bx, by, bz],
        h * 0.011,
        0.024,
      );
      // Keep finer forked branches visible after the leaves fall.
      for (let j = 0; j < 4; j += lightMode ? 2 : 1) {
        const theta = a + 2.4 * j,
          tip = [
            bx + Math.cos(theta) * r * 0.53,
            by + r * (0.27 + 0.11 * j),
            bz + Math.sin(theta) * r * 0.53,
          ];
        beam(bark, [bx, by, bz], tip, 0.032, 0.009, 5);
        if (lightMode) continue;
        for (let side of [-1, 1]) {
          const t = theta + side * 1.1;
          beam(
            bark,
            [(bx + tip[0]) / 2, (by + tip[1]) / 2, (bz + tip[2]) / 2],
            [
              tip[0] + Math.cos(t) * r * 0.26,
              tip[1] - 0.12,
              tip[2] + Math.sin(t) * r * 0.26,
            ],
            0.016,
            0.005,
            4,
          );
        }
      }
      crown(bx, by, bz, r * 0.63, hue, h > 6 ? 59 : 36);
    }
  }
  for (const [x, z, h, r] of surroundings.trees)
    if (Math.hypot(x, z) <= 39) tree(x, z, h, r);
  const deciduous = index.length;
  hedgeHeight = [];
  function hedge(x, z, tx, tz, h = 1.3) {
    const n = Math.ceil(Math.hypot(tx - x, tz - z) / 0.51);
    for (let i = 0; i <= n; i++) {
      const a = x + ((tx - x) * i) / n,
        b = z + ((tz - z) * i) / n;
      crown(a, ground(a, b) + h * 0.53, b, h * 0.59, 0.195, 28);
    }
  }
  hedge(-9, 9.6, -9, 13.7);
  hedge(-9, 13.7, -5.7, 13.7);
  hedge(-4.4, 10, -4.4, 13.1);
  hedge(-4.4, 13, -3.3, 13);
  // Ivy over the stone coping. The scan broadens into a hedge at the bend.
  for (let i = 1; i < gardenWall.length; i++) {
    const [x, y, z] = gardenWall[i - 1],
      [xx, yy, zz] = gardenWall[i];
    const steps = Math.ceil(Math.hypot(xx - x, zz - z) / 0.26);
    for (let j = 0; j < steps; j++) {
      const t = j / steps,
        a = x + t * (xx - x),
        b = z + t * (zz - z),
        top = y + t * (yy - y);
      const r = 0.29 + random() * 0.22;
      crown(a, top - 0.13, b, r, 0.2, 28);
      for (const side of [-1, 1]) {
        const trail = Math.floor(random() * 6);
        for (let l = 0; l < trail; l++)
          crown(
            a + side * wallWidth * 0.55,
            top - 0.12 - 0.17 * l,
            b,
            0.3,
            0.2,
            12,
          );
      }
    }
  }
  hedge(-6.65, -21.95, -5.75, -25.1, 1.72);
  hedge(-5.75, -25.1, -2.14, -34.2, 2.06);
  hedge(4.5, -13, 4.5, -19, 1.54);
  hedge(8, -6, 9, -15, 1.8);
  hedge(12, -5.2, 20, -5.2, 1.65);
  hedge(16, 7.8, 19.5, 7.8, 1.3);
  for (const [x, z, r] of [
    [-2.8, 9.98, 0.63],
    [-1.95, 9.86, 0.52],
    [1.13, 9.95, 0.38],
    [10.96, 9.85, 0.64],
    [11.68, 10, 0.54],
    [13, 7.69, 0.67],
    [16.4, 8.07, 0.75],
    [15, -4, 0.71],
    [19, -3.87, 0.78],
    [10.1, -6, 0.76],
    [-10, 10.5, 0.51],
  ])
    crown(x, ground(x, z) + r * 0.67, z, r, 0.19, 52);
  for (let i = 0; i < 23; i++)
    crown(-4.72 + random() * 0.6, 1 + random() * 2.2, 9.83, 0.5, 0.195, 12);
  const geo = new T.BufferGeometry();
  for (const [k, v, n] of [
    ["position", pos, 3],
    ["normal", norm, 3],
    ["uv", uv, 2],
    ["color", cols, 3],
  ])
    geo.setAttribute(k, new T.Float32BufferAttribute(v, n));
  // Hedges retain some cover. Distribute leaf loss across every tree.
  const cards = Array.from({ length: deciduous / 6 }, (_, i) => i);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  const evergreen = index.slice(deciduous);
  for (const i of cards)
    for (let k = 0; k < 6; k++) evergreen.push(index[6 * i + k]);
  geo.setIndex(evergreen);
  const plants = new T.Mesh(geo, leaf);
  plants.castShadow = plants.receiveShadow = true;
  root.add(plants);
  finish();
  const color = geo.attributes.color,
    base = color.array.slice();
  const tint = new T.Color(),
    frost = new T.Color(0xe6f4ff);
  return (cover, fall, mature, winter) => {
    geo.setDrawRange(
      0,
      index.length - deciduous + 6 * Math.round(cards.length * cover),
    );
    for (let i = 0; i < color.count; i += 4) {
      const tree = i < cards.length * 4,
        v = base[i * 3 + 1];
      const autumn = tree ? fall : fall * 0.42;
      const gold = 0.054 + 0.081 * ((i * 0.154509) % 1);
      tint.setHSL(
        T.MathUtils.lerp(0.205 + mature * 0.037, gold, autumn),
        0.46 + 0.24 * autumn,
        0.21 + 0.33 * v + 0.085 * autumn + (1 - mature) * 0.073,
      );
      if (!tree) tint.multiplyScalar(0.47 + 0.53 * cover);
      if (!tree && winter)
        tint.lerp(
          frost,
          T.MathUtils.smoothstep(hedgeHeight[i / 4 - cards.length], 0.06, 0.64),
        );
      for (let j = i; j < i + 4; j++) color.setXYZ(j, tint.r, tint.g, tint.b);
    }
    color.needsUpdate = true;
  };
}
export async function district(root) {
  const res = await fetch("assets/heights.bin");
  if (!res.ok) throw Error("Missing terrain");
  const heights = new Int16Array(await res.arrayBuffer());
  const g = new T.PlaneGeometry(1200, 1200, 300, 300);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let e = p.getX(i),
      n = -p.getZ(i);
    p.setXYZ(i, -0.342 * e - 0.94 * n, heights[i] / 100, -0.94 * e + 0.342 * n);
  }
  g.computeVertexNormals();
  const obj = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      map: texture("region.webp"),
      side: T.DoubleSide,
    }),
  );
  root.add(obj);
  const pts = data.field.map(([x, z]) => V(x, ground(x, z) + 1.8, z));
  const line = new T.Line(
    new T.BufferGeometry().setFromPoints(pts),
    new T.LineDashedMaterial({ color: 0xffe69b, dashSize: 3, gapSize: 1.6 }),
  );
  line.computeLineDistances();
  root.add(line);
  const outline = new T.Shape(data.field.map(([x, z]) => new T.Vector2(x, -z)));
  const shape = new T.ShapeGeometry(outline);
  shape.rotateX(-Math.PI / 2);
  const q = shape.attributes.position;
  for (let i = 0; i < q.count; i++)
    q.setY(i, ground(q.getX(i), q.getZ(i)) + 1.6);
  root.add(
    new T.Mesh(
      shape,
      new T.MeshBasicMaterial({
        color: 0xffc143,
        transparent: true,
        opacity: 0.32,
        side: T.DoubleSide,
      }),
    ),
  );
}
