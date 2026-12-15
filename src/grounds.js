import * as T from "three";
import { kit, random, grass, gravel, texture, lightMode, V } from "./build.js";
import data from "./site.json";
export function ground(x, z) {
  const u = T.MathUtils.clamp(x + 50, 0, 159.99),
    v = T.MathUtils.clamp(z + 65, 0, 109.99),
    a = Math.floor(u),
    b = Math.floor(v),
    i = 161 * b + a,
    H = data.local;
  const f = (j) => T.MathUtils.lerp(H[j], H[j + 1], u - a);
  const h = T.MathUtils.lerp(f(i), f(i + 161), v - b) / 100;
  if (Math.abs(x + 7.3) < 2.4 && Math.abs(z + 10.2) < 2.6) return 0.82;
  if (Math.abs(x + 1.2) < 3.15 && Math.abs(z + 10.7) < 3.3) return 0.46;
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
  const { box, beam, finish } = kit(root);
  const m = grass.clone();
  m.vertexColors = true;
  let g = new T.PlaneGeometry(320, 312, 320, 312);
  g.rotateX(-Math.PI / 2);
  g.translate(28, 0, -13);
  const p = g.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, ground(x, z));
    const variation =
      0.95 +
      0.1 * Math.sin(x * 0.48 + Math.sin(z * 0.7)) +
      0.13 * Math.cos(z * 0.27) +
      0.14 * random();
    colors.push(variation * 0.78, variation * 1.16, variation * 0.69);
    g.attributes.uv.setXY(i, x / 5, z / 5);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  let lawn = new T.Mesh(g, m);
  lawn.receiveShadow = true;
  root.add(lawn);
  function path(coords, width, mat, offset) {
    const curve = new T.CatmullRomCurve3(coords.map(([x, z]) => V(x, 0, z))),
      pos = [],
      uv = [],
      idx = [];
    for (let i = 0; i <= 120; i++) {
      const a = curve.getPointAt(i / 120),
        d = curve.getTangentAt(i / 120);
      for (let j = 0; j <= 6; j++) {
        const x = a.x + (j / 6 - 0.5) * d.z * width,
          z = a.z - (j / 6 - 0.5) * d.x * width;
        pos.push(x, ground(x, z) + offset, z);
        uv.push(((j / 6) * width) / 3, (i * curve.getLength()) / 360);
        const k = 7 * i + j;
        if (i && j) idx.push(k - 8, k - 1, k, k - 8, k, k - 7);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const obj = new T.Mesh(geo, mat);
    obj.receiveShadow = true;
    root.add(obj);
  }
  const lane = [
    [-50, 50],
    [-29, 26],
    [-15, 13],
    [-14, 0],
    [-13, -11],
    [-8, -31],
    [2, -46],
    [27, -78],
  ];
  const road = gravel.clone();
  road.color.setRGB(1.45, 1.42, 1.29);
  path(lane, 4.7, gravel, 0.087);
  path(lane, 3.8, road, 0.126);
  path(
    [
      [-15, 13],
      [-10, 15],
      [-4, 15],
      [3, 12.6],
      [12, 11.67],
      [16, 8],
    ],
    1.61,
    gravel,
    0.08,
  );
  path(
    [
      [-15, 13],
      [-16, 22],
      [-13, 39],
      [-14, 60],
    ],
    3.4,
    road,
    0.12,
  );
  path(
    [
      [5.3, 12.6],
      [5.34, 10.85],
      [5.35, 9.17],
    ],
    3.82,
    gravel,
    0.09,
  );
  path(
    [
      [4, -42],
      [4, -34],
      [2, -22],
      [-2, -16],
    ],
    1.8,
    gravel,
    0.085,
  );
  for (const poly of data.barn) {
    const [a, b, c] = poly,
      len = (v, w) => Math.hypot(w[0] - v[0], w[1] - v[1]);
    const w = len(a, b),
      d = len(b, c),
      x = (a[0] + c[0]) / 2,
      z = (a[1] + c[1]) / 2,
      y = ground(x, z),
      angle = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    box(0x9c896b, x, y + 1, z, w, 5.6, d, angle);
    for (const side of [-1, 1])
      box(
        side === 1 ? 0x9d7761 : 0x867b70,
        x + (side * Math.sin(angle) * d) / 4,
        y + 3.84 + d * 0.054,
        z + (side * Math.cos(angle) * d) / 4,
        w + 0.5,
        0.21,
        d * 0.52 + 0.32,
        angle,
        side * 0.213,
      );
  }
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
  return (date) => {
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
    foliage(cover, fall, T.MathUtils.smoothstep(d, 105, 159));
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
      bark = 0x594737;
    beam(
      bark,
      [x, y - 0.35, z],
      [x + 0.09, y + h * 0.78, z - 0.17],
      h * 0.024,
      0.04,
    );
    for (let i = 0; i < 8; i++) {
      let a = i * 2.39,
        rad = r * (0.36 + random() * 0.44),
        bx = x + rad * Math.sin(a),
        bz = z + rad * Math.cos(a),
        by = y + h * (0.53 + i * 0.055);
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
  for (const treeSpec of [
    [-17, 20, 6, 2.1],
    [20, 19, 7.8, 2.16],
    [-16, -12, 8, 2.6],
    [6, -13, 7, 3.4],
    [15, -10, 6, 3],
    [26, 8.5, 6.6, 2.6],
    [25, -3, 5, 2.9],
    [29, 14, 8, 3.6],
    [-20, 18, 8, 3.7],
    [-22, 23, 9, 3.2],
    [-16, 29, 6, 3],
    [-5, -26, 8, 3],
    [-14, -23, 6, 2.8],
    [5, -23, 10, 5],
    [29, -28, 6, 3],
  ])
    tree(...treeSpec);
  for (let i = 0; i < 42; i++) {
    let x = random() * 94 - 36;
    tree(x, -24 - random() * 15, 5 + random() * 9, 2.2 + random() * 3);
  }
  for (let i = 0; i < 27; i++)
    tree(
      30 + random() * 53,
      random() * 27 - 11,
      4 + random() * 4,
      1.9 + random() * 1.8,
    );
  const deciduous = index.length;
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
  hedge(-10, -8, -10, -15, 1.2);
  hedge(-4, -15, -9, -15, 1.5);
  hedge(2, -13, 2, -19, 1.54);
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
  const tint = new T.Color();
  return (cover, fall, mature) => {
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
