import * as T from "three";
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
  for (const side of [-1, 1]) {
    const z = 2.2 + side * 7.05;
    b(stone, 0, 4.83, z - side * 0.08, 23.5, 0.17, 0.15);
    const drop = 2.77,
      run = 7.65,
      angle = Math.atan(drop / run);
    roofPanel(
      0,
      7.53 - drop / 2,
      2.2 + (side * run) / 2,
      24.05,
      0.17,
      Math.hypot(run, drop),
      side === 1 ? 0 : Math.PI,
      angle,
      3.65,
    );
    b(oak, 0, 4.62, 2.2 + side * 9.85 - side * 2.2, 24, 0.17, 0.14);
    beam(
      metal,
      [-12, 4.61, 2.2 + side * 7.7],
      [12, 4.61, 2.2 + side * 7.7],
      0.07,
    );
    for (let x = -11.65; x < 12; x += 0.57)
      b(oak, x, 4.62, z + side * 0.24, 0.085, 0.12, 0.65, 0, angle * side);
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
    for (let j of [-1, 1])
      beam(0x675342, [x, 7.42, 2.2], [x, 4.64, 2.2 + j * 7.64], 0.082);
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
  for (let i of [-10.2, -6.8, -3.7, -1.35]) {
    windowAt(i, 2.04, 1.08, 1.47, -4.87, false);
    windowAt(i, 3.95, 0.72, 0.77, -4.87, false);
  }
  // Low garden-side extension and covered dining space.
  b(stone, -7.65, 1.64, -6.22, 8.1, 2.66, 2.77);
  for (let i of [-10, -5.3]) windowAt(i, 1.89, 1.37, 1.78, -7.63, false);
  roofPanel(-2.8, 3.44, -6.42, 18, 0.14, 3.78, Math.PI, 0.28, 2.65);
  roofPanel(-1.2, 2.87, -10.65, 5.07, 0.15, 5.6, Math.PI, 0.19, 2.65);
  for (let x of [-3.35, 0.96]) {
    b(oak, x, 2.65, -10.65, 0.16, 0.22, 5.56, 0, -0.19);
    b(stone, x, 1.49, -13, 0.33, 2.11, 0.34);
  }
  b(oak, -1.2, 2.27, -13.21, 4.9, 0.2, 0.24);
  b(oak, 0.99, 1.66, -5.05, 1.43, 2.26, 0.28);
  b(glass, 0.99, 1.69, -5.21, 1.22, 2.08, 0.111);
  b(oak, 0.99, 1.69, -5.28, 0.083, 2.08, 0.067);
  b(wood, 6.52, 2, -5.01, 4.48, 4.93, 0.32);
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
  b(gravel, -7.3, 0.876, -10.51, 4.35, 0.105, 4.27);
  table(-7.3, 0.938, -10.36);
  flowers(-8.8, 0.935, -9.33, 0.268);
  flowers(-6.19, 0.935, -11.71, 0.21);
  b(gravel, -6.58, 0.72, 11.58, 4.4, 0.15, 3.61);
  table(-6.6, 0.8, 11.8, { check: true });
  b(gravel, -1.2, 0.52, -10.7, 5.51, 0.115, 5.6);
  table(-1.1, 0.58, -10.65, { covered: true });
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
  for (let x of [-4.3, 1.9]) b(wall, x, 0.98, -11.71, 0.32, 1.1, 7.7);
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
