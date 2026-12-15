import * as T from "three";
import { rear, gardenWall, wallWidth } from "./rear.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { kit, stone, roof, wood, wall, gravel, random } from "./build.js";
export function buildHouse(root) {
  const { box: b, cyl, beam, face, finish, add } = kit(root);
  const flowersKit = kit(root);
  const accessories = kit(root),
    caps = kit(root);
  const powder = 0xdbe8f6;
  function roofPanel(x, y, z, w, h, d, ry, angle, tile) {
    b(roof, x, y, z, w, h, d, ry, angle, 0, tile);
    // A rounded lip projects just over the eaves and meets at the ridge.
    caps.add(
      new RoundedBoxGeometry(w + 0.045, 0.104, d + 0.094, 1, 0.049),
      powder,
      x,
      y + (h / 2 + 0.025) / Math.cos(angle),
      z,
      angle,
      ry,
    );
  }
  const patch = document.createElement("canvas");
  patch.width = patch.height = 128;
  const ctx = patch.getContext("2d"),
    gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(24,18,8,.64)");
  gradient.addColorStop(0.56, "rgba(27,22,17,.29)");
  gradient.addColorStop(1, "rgba(24,18,8,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(patch),
    transparent: true,
    depthWrite: false,
  });
  function shadow(x, y, z, w, d) {
    const o = new T.Mesh(new T.PlaneGeometry(w, d), shade);
    o.position.set(x, y + 0.008, z);
    o.rotation.x = -Math.PI / 2;
    root.add(o);
  }
  function flowers(x, y, z, size, color = 0xdda49e) {
    const r = size;
    cyl(0x9b5637, x, y + 0.66 * r, z, r * 0.71, r * 1.32, r, 16);
    cyl(0xad6744, x, y + r * 1.28, z, r * 1.07, r * 0.24, r * 1.07, 16);
    cyl(0x482f21, x, y + r * 1.42, z, r * 0.93, 0.03);
    shadow(x, y, z, r * 3.2, r * 3.2);
    const { beam, add } = flowersKit;
    for (let j = 0; j < 20; j++) {
      const a = j * 2.4,
        h = r * (1.56 + random() * 0.97),
        dx = Math.sin(a) * r * 0.77,
        dz = Math.cos(a) * r * 0.77;
      const v = [x + dx, y + h, z + dz];
      beam(0x3e5b29, [x, y + r, z], v, r * 0.065, r * 0.034, 5);
      add(
        new T.IcosahedronGeometry(r * 0.39, 0).scale(0.54, 1, 0.46),
        j % 2 ? 0x587935 : 0x758542,
        ...v,
        a,
        0.5,
        1.1,
      );
      if (j % 2)
        add(
          new T.IcosahedronGeometry(r * 0.246, 1),
          j % 3 ? color : 0xf9dfcb,
          x + dx,
          y + h + r * 0.21,
          z + dz,
        );
    }
  }
  const trim = 0xd6c4a0,
    green = 0x9ca590,
    oak = 0x62412d,
    metal = 0x514f41,
    dark = 0x29251f,
    glass = new T.MeshStandardMaterial({
      color: 0x39464a,
      roughness: 0.27,
      emissive: 0xffb467,
      emissiveIntensity: 0,
    }),
    lamps = new T.MeshStandardMaterial({
      color: 0xffedb5,
      emissive: 0xffb75a,
      emissiveIntensity: 0,
    });
  b(stone, 0, 1.96, 2.2, 23.5, 5.72, 14.1, 0, 0, 0, 3.8);
  // The garden end steps forward under a longer roof slope.
  b(stone, -7.225, 1.91, -5.34, 9.05, 5.46, 1, 0, 0, 0, 3.8);
  for (const x of [-11.75, -2.7])
    face(
      stone,
      [
        [x, 4.63, -5.84],
        [x, 4.63, -4.85],
        [x, 4.98, -4.85],
      ],
      [
        [0, 0],
        [0.26, 0],
        [0.26, 0.09],
      ],
    );
  const street = {
    left: -12.025,
    right: 12.025,
    wall: 9.25,
    eave: 9.85,
    height: 4.76,
  };
  for (const { left, right, wall: z, eave, height } of [street, ...rear]) {
    const side = Math.sign(z),
      center = (left + right) / 2,
      width = right - left;
    const drop = 7.53 - height,
      run = Math.abs(eave - 2.2),
      angle = Math.atan(drop / run);
    const top = height + (Math.abs(eave - z) * drop) / run - 0.07;
    const start = Math.max(left, -11.75),
      end = Math.min(right, 11.75);
    b(
      stone,
      (start + end) / 2,
      top - 0.12,
      z - side * 0.09,
      end - start,
      0.24,
      0.16,
    );
    roofPanel(
      center,
      7.53 - drop / 2,
      (2.2 + eave) / 2,
      width,
      0.17,
      Math.hypot(run, drop),
      side === 1 ? 0 : Math.PI,
      angle,
      3.65,
    );
    b(oak, center, height - 0.105, eave, width, 0.13, 0.14);
    beam(
      metal,
      [left, height - 0.09, eave + side * 0.08],
      [right, height - 0.09, eave + side * 0.08],
      0.064,
    );
    for (let x = left + 0.3; x < right - 0.05; x += 0.57)
      b(
        oak,
        x,
        height - 0.06,
        (z + eave) / 2,
        0.085,
        0.12,
        Math.abs(eave - z),
        0,
        angle * side,
      );
  }
  for (let x = -11.9; x < 12; x += 0.38)
    beam(
      random() > 0.5 ? 0x9c5030 : 0xb15b3c,
      [x, 7.53, 2.2],
      [x + 0.39, 7.53, 2.2],
      0.145,
      0.128,
    );
  for (let s of [-1, 1]) {
    const x = s * 11.76,
      m = s === 1 ? 0xe5e2ce : stone;
    face(
      m,
      [
        [x, 4.8, -4.86],
        [x, 4.8, 9.26],
        [x, 7.5, 2.2],
      ],
      [
        [0, 0],
        [3.72, 0],
        [1.86, 0.74],
      ],
    );
    if (s === 1) b(m, x, 2.13, 2.2, 0.06, 5.43, 14.1);
    const end = s === 1 ? rear[rear.length - 1] : rear[0];
    for (const slope of [end, street])
      beam(
        0x675342,
        [x, 7.42, 2.2],
        [x, slope.height - 0.12, slope.eave],
        0.082,
      );
  }
  for (const x of [-9, -3.6, 2.2, 10.15]) {
    const z = x === 10.15 ? 3.9 : 1.55;
    b(stone, x, 7.41, z, 0.78, 1.46, 0.65);
    b(trim, x, 8.15, z, 0.9, 0.13, 0.8);
    for (let t of [-0.19, 0.19]) {
      cyl(0x9f4e31, x + t, 8.39, z, 0.13, 0.4, 0.11);
      cyl(0x422f23, x + t, 8.59, z, 0.09, 0.02);
    }
  }
  for (const x of [-11.3, -4.85, 3.35, 11.3]) {
    beam(metal, [x, 0.42, 9.39], [x, 4.32, 9.39], 0.052);
    beam(metal, [x, 4.32, 9.39], [x, 4.64, 9.9], 0.055);
  }
  function windowAt(x, y, w = 1.05, h = 1.22, z = 9.27, shutter = true) {
    let s = Math.sign(z);
    b(trim, x, y, z, w + 0.29, h + 0.27, 0.12);
    b(oak, x, y, z + s * 0.068, w + 0.08, h + 0.1, 0.085);
    b(glass, x, y, z + s * 0.115, w, h, 0.03);
    b(0x948570, x, y, z + s * 0.145, 0.047, h, 0.048);
    for (let i of [-0.21, 0.21])
      b(oak, x, y + h * i, z + s * 0.14, w, 0.033, 0.03);
    b(trim, x, y - h / 2 - 0.09, z + s * 0.09, w + 0.35, 0.105, 0.32);
    caps.soft(
      powder,
      x,
      y - h / 2 - 0.025,
      z + s * 0.208,
      w + 0.33,
      0.048,
      0.107,
      0.022,
    );
    if (shutter)
      for (let k of [-1, 1]) {
        const cx = x + k * (w * 0.75 + 0.08);
        b(green, cx, y, z + s * 0.12, w / 2, h + 0.06, 0.07);
        for (let j = -2; j < 3; j++)
          b(0x82907d, cx + j * w * 0.09, y, z + s * 0.157, 0.007, h, 0.009);
        for (let j of [-1, 1])
          b(
            0xb4b9a2,
            cx,
            y + j * h * 0.34,
            z + s * 0.18,
            w * 0.49,
            0.067,
            0.04,
          );
        b(
          0xb4b9a2,
          cx,
          y,
          z + s * 0.183,
          0.05,
          h * 0.77,
          0.04,
          0,
          0,
          -k * 0.43,
        );
      }
  }
  function door(x, y, n, z = 9.28) {
    b(trim, x, y + 1.09, z, 1.23, 2.25, 0.17);
    b(dark, x, y + 1.03, z + 0.095, 0.98, 2.09, 0.07);
    b(green, x, y + 1, z + 0.132, 0.885, 2.03, 0.067);
    for (let j = -4; j <= 4; j++)
      b(0x7d8677, x + j * 0.093, y + 1, z + 0.17, 0.01, 2, 0.014);
    if (n !== 15) {
      b(trim, x, y + 1.57, z + 0.19, 0.355, 0.355, 0.04, 0, 0, 0.785);
      b(0x202820, x, y + 1.57, z + 0.221, 0.265, 0.265, 0.03, 0, 0, 0.785);
    }
    b(metal, x - 0.33, y + 1, z + 0.215, 0.12, 0.052, 0.082);
    if (n) {
      const plaque = document.createElement("canvas");
      plaque.width = 160;
      plaque.height = 112;
      const pen = plaque.getContext("2d");
      pen.fillStyle = "#153662";
      pen.fillRect(0, 0, 160, 112);
      pen.strokeStyle = "#eee9d6";
      pen.lineWidth = 5;
      pen.strokeRect(4, 4, 152, 104);
      pen.fillStyle = "#fffbec";
      pen.font = "bold 86px Georgia";
      pen.textAlign = "center";
      pen.fillText(String(n), 80, 85);
      const map = new T.CanvasTexture(plaque);
      map.colorSpace = T.SRGBColorSpace;
      add(
        new T.PlaneGeometry(0.236, 0.164),
        new T.MeshStandardMaterial({ map }),
        x - 0.71,
        y + 1.85,
        z + 0.138,
      );
    }
    b(metal, x + 0.77, y + 1.95, z + 0.14, 0.053, 0.29, 0.26);
    cyl(metal, x + 0.77, y + 2.03, z + 0.3, 0.166, 0.14, 0.037, 6);
    cyl(lamps, x + 0.77, y + 1.822, z + 0.3, 0.089, 0.29, 0.127, 6);
    cyl(metal, x + 0.77, y + 1.66, z + 0.3, 0.101, 0.05, 0.101, 6);
    b(trim, x, y + 0.015, z + 0.3, 1.2, 0.12, 0.61);
    for (const a of [-1, 1]) {
      b(0x736855, x + a * 0.52, y + 1.05, z + 0.19, 0.045, 2.08, 0.085);
    }
    b(0x9e8860, x, y + 2.18, z + 0.19, 1.41, 0.2, 0.29);
  }
  // No. 11 spans the sofa and dining windows. No fourth street door is documented.
  windowAt(-10.69, 1.95, 0.61, 0.75, 9.27, false);
  windowAt(-9.49, 1.68, 0.98, 1.11, 9.27, false);
  windowAt(-9.49, 3.74, 1.01, 1.04, 9.27, false);
  door(-5.65, 0.57, 11);
  windowAt(-7.23, 1.68, 0.97, 1.11);
  windowAt(-7.23, 3.74, 1.01, 1.04);
  door(2.38, 0.36, 13);
  windowAt(-0.24, 1.52, 1.15, 1.21);
  windowAt(-0.24, 3.65, 1.16, 1.25);
  door(8.42, 0.25, 15);
  windowAt(10.03, 1.48, 0.65, 0.81, 9.27, false);
  b(oak, 5.51, 2.33, 9.32, 4.09, 4.15, 0.22);
  for (let i = 0; i < 26; i++)
    b(
      i % 2 ? 0xa4a493 : 0x9fa28f,
      3.62 + i * 0.15,
      2.23,
      9.46,
      0.144,
      3.91,
      0.145,
    );
  b(0x585646, 5.5, 2.23, 9.535, 0.023, 3.91, 0.04);
  for (let dx of [-0.51, 0.51])
    b(0x7a796b, 5.47 + dx, 1.34, 9.55, 0.04, 2, 0.04);
  b(0x737768, 5.47, 2.33, 9.55, 1.04, 0.04, 0.04);
  for (const [z, y, w, h] of [
    [3, 1.15, 1.86, 2.3],
    [2.5, 4.63, 1.06, 1.22],
    [6.69, 1.33, 0.79, 0.96],
  ]) {
    b(trim, 11.81, y, z, 0.15, h + 0.24, w + 0.23);
    b(oak, 11.91, y, z, 0.12, h + 0.08, w + 0.1);
    b(glass, 11.99, y, z, 0.04, h, w);
    b(oak, 12.02, y, z, 0.05, h, 0.06);
    b(trim, 12, y - h * 0.5 - 0.1, z, 0.31, 0.095, w + 0.33);
  }
  // Narrow, single lights between the tiled canopies and the main eaves.
  for (const { left, right, wall: z, awning, windows } of rear) {
    if (!awning) continue;
    const { high, low, edge, left: start = left } = awning;
    const angle = Math.atan((high - low) / (z - edge));
    const x = (start + right) / 2,
      width = right - start;
    roofPanel(
      x,
      (high + low) / 2 - 0.07 / Math.cos(angle),
      (z + edge) / 2,
      width,
      0.14,
      Math.hypot(high - low, z - edge),
      Math.PI,
      angle,
      2.65,
    );
    b(oak, x, low - 0.19, edge + 0.17, width, 0.17, 0.18);
    for (let a = start + 0.28; a < right; a += 0.62)
      b(
        oak,
        a,
        (high + low) / 2 - 0.19,
        (z + edge) / 2,
        0.091,
        0.115,
        Math.hypot(high - low, z - edge) + 0.09,
        0,
        -angle,
      );
    for (const { x, bottom, width: w, height: h, diamond } of windows) {
      const y = bottom + h / 2;
      b(trim, x, y, z - 0.015, w + 0.1, h, 0.065);
      b(oak, x, y, z - 0.055, w, h - 0.045, 0.06);
      b(glass, x, y, z - 0.089, w - 0.11, h - 0.12, 0.025);
      b(trim, x, bottom + 0.025, z - 0.064, w + 0.14, 0.053, 0.18);
      if (diamond) {
        for (const a of [-1, 1])
          for (const q of [-1, 1])
            beam(
              metal,
              [x + a * 0.095, y, z - 0.106],
              [x, y + q * 0.17, z - 0.106],
              0.012,
            );
      }
    }
  }
  // The right-hand terrace is open, with the door behind the posts.
  function glazedDoor(x, y, z, w, h) {
    b(oak, x, y, z - 0.055, w + 0.14, h + 0.1, 0.14);
    b(glass, x, y, z - 0.14, w, h, 0.044);
    b(oak, x, y, z - 0.168, 0.065, h, 0.042);
  }
  glazedDoor(-9.13, 1.95, -5.84, 1.14, 2.06);
  glazedDoor(0.99, 1.66, -4.85, 1.22, 2.08);
  b(oak, -6.14, 2.19, -5.88, 0.21, 0.46, 0.1);
  b(glass, -6.14, 2.19, -5.94, 0.13, 0.38, 0.03);
  // The roadside wall joins the stone end of the covered terrace.
  const [endX, , endZ] = gardenWall[0];
  b(wall, endX, 1.83, (endZ - 5.84) / 2, wallWidth, 2.64, -5.84 - endZ);
  for (const x of [endX - wallWidth / 2, endX + wallWidth / 2])
    face(
      wall,
      [
        [x, 3.15, endZ],
        [x, 3.15, -5.84],
        [x, 3.58, -5.84],
      ],
      [
        [0, 0],
        [1.1, 0],
        [1.1, 0.22],
      ],
    );
  for (let i = 1; i < gardenWall.length; i++) {
    const [x, y, z] = gardenWall[i - 1],
      [xx, yy, zz] = gardenWall[i];
    const length = Math.hypot(xx - x, zz - z),
      angle = Math.atan2(z - zz, xx - x);
    const top = (y + yy) / 2,
      base = 0.4;
    b(
      wall,
      (x + xx) / 2,
      (top - 0.06 + base) / 2,
      (z + zz) / 2,
      length + 0.025,
      top - 0.06 - base,
      wallWidth,
      angle,
      0,
      0,
      1.9,
    );
    const count = Math.ceil(length / 0.52);
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count;
      b(
        j % 3 === 0 ? 0x998267 : 0xb29d7c,
        x + t * (xx - x),
        y + t * (yy - y) - 0.068,
        z + t * (zz - z),
        length / count - 0.007,
        0.136,
        wallWidth + 0.052,
        angle,
      );
    }
  }
  for (const x of [endX, -8.07, -3.26])
    b(x === -3.26 ? oak : stone, x, 1.84, -7.94, 0.31, 2.53, 0.32);
  for (const x of [-0.44, 4.52]) b(stone, x, 1.42, -7.81, 0.33, 2.28, 0.34);
  b(wood, 8.52, 2.17, -4.94, 6.12, 5.32, 0.21);
  for (let y = 0.12; y < 4.8; y += 0.18)
    b(0x493828, 8.52, y, -5.048, 6.12, 0.011, 0.012);
  // Side return between the two gardens, falling towards the gravel court.
  roofPanel(-1.83, 2.87, -10.51, 5.22, 0.14, 3.05, Math.PI / 2, 0.095, 2.65);
  b(wall, -3.19, 1.61, -10.47, 0.34, 2.74, 5.16);
  b(oak, -0.48, 2.57, -10.46, 0.17, 0.18, 5.21);
  b(stone, -0.48, 1.42, -12.88, 0.32, 2.28, 0.34);
  b(wall, -1.84, 1.53, -12.91, 2.85, 2.58, 0.29);
  function table(x, y, z, { check = false, covered = false } = {}) {
    shadow(x, y + 0.003, z, 3.44, 2.87);
    const m = check ? 0xf0d6b7 : 0x996c49;
    b(m, x, y + 0.79, z, 1.95, 0.09, 0.93);
    for (let a of [-1, 1])
      for (let q of [-1, 1]) {
        b(oak, x + a * 0.81, y + 0.4, z + q * 0.34, 0.075, 0.8, 0.075);
        const xx = x + a * 0.51,
          zz = z + q * 0.814;
        b(green, xx, y + 0.466, zz, 0.46, 0.057, 0.45);
        for (let t of [-1, 1])
          for (let u of [-1, 1])
            b(
              metal,
              xx + t * 0.192,
              y + (q === u ? 0.44 : 0.235),
              zz + u * 0.181,
              0.027,
              q === u ? 0.89 : 0.47,
              0.027,
            );
        b(green, xx, y + 0.8, zz + q * 0.18, 0.47, 0.165, 0.04);
      }
    if (!covered) caps.soft(powder, x, y + 0.86, z, 1.98, 0.075, 0.96, 0.036);
    if (check) {
      for (let i = -9; i < 10; i += 2)
        accessories.box(
          0xbd5942,
          x + i * 0.096,
          y + 0.842,
          z,
          0.092,
          0.008,
          0.94,
        );
      for (let i = -4; i <= 4; i += 2)
        accessories.box(
          0xd77a64,
          x,
          y + 0.85,
          z + i * 0.098,
          1.96,
          0.008,
          0.082,
        );
    }
    for (const s of [-1, 1])
      for (const q of [-1, 1]) {
        const xx = x + s * 0.54,
          zz = z + q * 0.244;
        accessories.cyl(0xddd4bc, xx, y + 0.88, zz, 0.143, 0.024, 0.153, 24);
        accessories.cyl(0xfff7e5, xx, y + 0.896, zz, 0.126, 0.012, 0.124, 24);
        accessories.cyl(
          0x678688,
          xx + 0.201,
          y + 0.931,
          zz,
          0.04,
          0.131,
          0.045,
        );
      }
    flowers(x + 0.16, y + 0.87, z, 0.095);
  }
  b(gravel, -6.45, 0.79, -7.13, 7.5, 0.28, 2.72);
  table(-5.71, 0.938, -7.07, { covered: true });
  flowers(-8.15, 0.935, -8.26, 0.268);
  flowers(-4.12, 0.935, -8.16, 0.21);
  b(gravel, -6.58, 0.72, 11.58, 4.4, 0.15, 3.61);
  table(-6.6, 0.8, 11.8, { check: true });
  b(gravel, 1.37, 0.46, -6.52, 8.44, 0.235, 3.34);
  b(gravel, 0.35, 0.45, -10.86, 7.11, 0.255, 5.34);
  table(2.06, 0.58, -6.45, { covered: true });
  b(gravel, 15.77, 0.165, 1.58, 7.95, 0.12, 10.75, 0, 0, 0.0, 4);
  table(14, 0.23, 2);
  flowers(-7.99, 0.803, 10.57, 0.246);
  flowers(-5.01, 0.807, 10.04, 0.232, 0xccc6f9);
  flowers(1.71, 0.39, 9.96, 0.28);
  flowers(3.12, 0.336, 9.79, 0.187);
  flowers(7.84, 0.22, 9.93, 0.222, 0xb7bdd5);
  flowers(9.26, 0.19, 9.98, 0.24);
  flowers(-2.87, 0.588, -12.21, 0.31);
  flowers(0.39, 0.588, -9.84, 0.28);
  flowers(12.58, 0.23, 4.28, 0.306);
  flowers(12.49, 0.23, 4.94, 0.229);
  flowers(13.13, 0.23, -0.33, 0.25);
  shadow(16.76, 0.231, -1.15, 3.42, 2.6);

  b(wood, 0, 0.92, 9.968, 1.67, 0.108, 0.41);
  for (const x of [-0.677, 0.677]) b(oak, x, 0.7, 9.98, 0.103, 0.51, 0.31);
  for (let z of [-1.6, -0.65]) {
    b(oak, 16.75, 0.48, z, 1.92, 0.17, 0.68);
    accessories.box(0xe4ddca, 16.75, 0.6, z, 1.9, 0.1, 0.63);
    accessories.box(0xe8e5d7, 16.05, 0.755, z, 0.49, 0.1, 0.63, 0, 0, -0.45);
  }
  accessories.cyl(0x856046, 14, 0.32, 2, 0.035, 0.01);
  accessories.beam(metal, [14, 0.28, 2], [14, 2.7, 2], 0.034);
  accessories.cyl(0xf6e6c6, 14, 2.57, 2, 1.47, 0.47, 0.06, 10);
  b(wall, -3.18, 0.98, -14.33, 0.32, 1.1, 2.64);
  b(wall, 4.5, 0.81, -10.5, 0.32, 0.82, 5.55);
  b(wall, 15, 0.61, 7.32, 6.55, 1.08, 0.48);
  b(wall, 18, 0.42, 8.45, 0.42, 0.8, 2.6);
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 5; j++)
      beam(
        i % 2 ? oak : 0x896045,
        [12.2 + i * 0.18, 0.36 + j * 0.167, 8.95],
        [12.2 + i * 0.18, 0.36 + j * 0.167, 9.6 + random() * 0.12],
        0.095,
      );
  finish();
  function seasonalMeshes(batch) {
    const start = root.children.length;
    batch.finish();
    return root.children.slice(start);
  }
  const sprigs = seasonalMeshes(flowersKit);
  const summer = seasonalMeshes(accessories);
  const snow = seasonalMeshes(caps);
  return (night, cover, winter = false) => {
    for (const o of summer) o.visible = !winter;
    for (const o of snow) o.visible = winter;
    glass.emissiveIntensity = night * 0.83;
    lamps.emissiveIntensity = night * 1.72;
    for (const o of sprigs) o.visible = cover > 0.6;
  };
}
