import { kit, wood, stone } from "./build.js";
export const units = [
  {
    name: "L’Autre Maison",
    short: "L’Autre",
    number: "11",
    left: -8,
    right: -3.5,
    depth: 10.1,
    door: -5.65,
    base: 0.58,
    accent: 0xb46c51,
    url: "https://www.natuurhuisje.be/vakantiehuisje/31928",
    outside:
      "A sheltered table, clipped hedge and pale shutters mark the entrance to No. 11.",
    ground:
      "Open kitchen, living room with wood stove and a separate WC. The front table sits just outside.",
    upper:
      "Two bedrooms and a bathroom with shower and WC share the upper floor.",
    garden: [-6.58, 1.66, 11.65],
  },
  {
    name: "Maison des Voisins",
    short: "Voisins",
    number: "13",
    left: -3.5,
    right: 3.38,
    depth: 10.1,
    door: 2.38,
    base: 0.38,
    accent: 0x788876,
    url: "https://www.natuurhuisje.be/vakantiehuisje/37931",
    outside:
      "Beside the barn doors. The covered terrace faces an enclosed gravel garden behind the house.",
    ground:
      "Kitchen, sitting room with fireplace and a downstairs shower room with WC.",
    upper:
      "Two double bedrooms and a separate WC. The main bathroom is downstairs.",
    garden: [-1.1, 1.4, -10.65],
  },
  {
    name: "Numéro 15",
    short: "Numéro 15",
    number: "15",
    left: 7.45,
    right: 11.78,
    depth: 11.6,
    door: 8.42,
    base: 0.24,
    accent: 0x547078,
    url: "https://www.natuurhuisje.be/vakantiehuisje/31821",
    outside:
      "Through the small door beyond the barn. The white gable looks out over a gravel terrace and fruit trees.",
    ground:
      "Open kitchen and a wood-burning stove beside the sitting area. The garden opens towards the fields.",
    upper: "Two bedrooms and a bathroom upstairs under the pitched roof.",
    garden: [14, 0.98, 2],
  },
  {
    name: "Private gîte",
    short: "Private",
    number: "IV",
    left: -11.78,
    right: -8,
    depth: 9.1,
    door: -10.2,
    base: 1.04,
    accent: 0xc5934a,
    url: "https://www.sfeerboerderij.be/",
    outside:
      "The owners use the fourth gîte on weekends. Its position at the lane end is a hypothesis.",
    ground:
      "An illustrative kitchen and living space based on the seller’s description. Entrance and room arrangement are unknown.",
    upper:
      "Two bedrooms are reported. This bathroom position and the entire floor layout are illustrative.",
    garden: [-7.3, 1.62, -10.36],
  },
];
export function rooms(root, unit, upper) {
  const { left, right, depth: d, accent, number } = unit;
  const { box: b, soft, cyl, beam, finish } = kit(root);
  const w = right - left,
    x = (left + right) / 2,
    z = 2,
    front = z + d / 2,
    back = z - d / 2;
  const linen = 0xf5ebd6,
    plaster = 0xe6ddc8,
    timber = 0x8e5e3a,
    iron = 0x373a35;
  const base = upper ? wood : 0x777a72;
  b(0x513f33, x, -0.18, z, w - 0.025, 0.34, d);
  b(base, x, -0.016, z, w - 0.13, 0.055, d - 0.13, 0, 0, 0, 2.4);
  if (!upper) {
    for (let i = left + 0.45; i < right; i += 0.57)
      b(0x555952, i, 0.016, z, 0.012, 0.009, d);
    for (let i = back + 0.5; i < front; i += 0.57)
      b(0x555952, x, 0.017, i, w, 0.009, 0.012);
  }
  for (let side of [-1, 1]) {
    let a = x + side * (w / 2 - 0.078);
    b(plaster, a, 0.42, z, 0.14, 0.84, d);
    b(timber, a, 0.81, z, 0.152, 0.05, d);
    b(0x806349, a - side * 0.08, 0.066, z, 0.025, 0.12, d);
  }
  function end(z, door) {
    let entrance = Math.min(right - 0.68, Math.max(left + 0.68, unit.door));
    if (door) {
      for (const [a, q] of [
        [left, entrance - 0.51],
        [entrance + 0.51, right],
      ])
        b(stone, (a + q) / 2, 0.39, z, q - a, 0.78, 0.17);
      b(0xa6a692, entrance - 0.32, 0.38, z - 0.43, 0.08, 0.74, 0.92, -0.38);
    } else {
      for (let side of [-1, 1])
        b(
          stone,
          x + (side * (w + 1.49)) / 4,
          0.79,
          z,
          (w - 1.49) / 2,
          1.59,
          0.18,
        );
      b(plaster, x, 0.34, z, 1.5, 0.67, 0.18);
      b(timber, x, 0.7, z, 1.62, 0.08, 0.27);
      for (let j of [-0.74, 0, 0.74]) b(timber, x + j, 1.2, z, 0.06, 1.1, 0.08);
      b(timber, x, 1.72, z, 1.56, 0.075, 0.08);
    }
  }
  end(back, false);
  end(front, !upper);
  function bath(bx, bz, bw, bd, shower) {
    b(0xb3b6a9, bx, 0.045, bz, bw, 0.07, bd);
    b(plaster, bx + bw / 2, 0.5, bz, 0.12, 1, bd);
    for (let a of [-1, 1])
      b(plaster, bx - 0.31, 0.48, bz + a * bd * 0.5, bw - 0.61, 0.96, 0.115);
    soft(linen, bx - 0.28, 0.24, bz + 0.19, 0.42, 0.45, 0.63, 0.17);
    soft(0x797f76, bx - 0.28, 0.48, bz + 0.23, 0.27, 0.024, 0.33, 0.06);
    b(timber, bx + 0.29, 0.37, bz + 0.51, 0.48, 0.62, 0.48);
    cyl(0xffffff, bx + 0.29, 0.77, bz + 0.51, 0.19, 0.16, 0.22);
    if (shower) {
      b(0xd0e0df, bx, 0.115, bz - 0.68, bw - 0.09, 0.06, 0.86);
      b(0x93afab, bx - 0.26, 0.58, bz - 0.29, bw - 0.57, 0.98, 0.054);
      cyl(iron, bx - 0.49, 1.28, bz - 0.91, 0.13, 0.06);
    }
  }
  const hasBath = upper ? number !== "13" : number === "13";
  if (hasBath || upper || number === "11")
    bath(left + 0.83, z, 1.48, hasBath ? 2.36 : 1.48, hasBath);
  for (let j = 0; j < 10; j++) {
    const h = upper ? 0.07 : 0.094 * (j + 1);
    b(timber, right - 0.58, h / 2, z + 1.35 - j * 0.275, 0.89, h, 0.25);
  }
  if (!upper) {
    for (let j = 0; j < 4; j++)
      b(
        iron,
        right - 1.03,
        0.49 + j * 0.14,
        z + 1.4 - j * 0.91,
        0.035,
        0.78,
        0.035,
      );
    beam(
      iron,
      [right - 1.03, 0.81, z + 1.44],
      [right - 1.03, 1.29, z - 1.35],
      0.035,
    );
    const row = back + 1.95;
    for (let j = 0; j < 5; j++) {
      const q = back + 0.53 + j * 0.588;
      b(wood, left + 0.46, 0.49, q, 0.68, 0.91, 0.562);
      b(iron, left + 0.803, 0.68, q, 0.031, 0.05, 0.22);
    }
    b(0xd0c2a8, left + 0.47, 0.975, row - 0.26, 0.75, 0.095, 3.015);
    b(iron, left + 0.53, 1.04, back + 0.95, 0.53, 0.038, 0.7);
    for (let j of [-1, 1])
      for (let t of [-1, 1])
        cyl(
          0x888983,
          left + 0.53 + j * 0.136,
          1.06,
          back + 0.96 + t * 0.17,
          0.095,
          0.026,
        );
    soft(0x5c635f, left + 0.48, 1.04, back + 2.35, 0.49, 0.032, 0.58);
    cyl(iron, left + 0.25, 1.18, back + 2.35, 0.024, 0.32);
    const tx = x + 0.42,
      tz = back + 1.92;
    b(timber, tx, 0.789, tz, 0.85, 0.1, 1.47);
    for (let j of [-1, 1])
      for (let t of [-1, 1]) {
        b(iron, tx + j * 0.34, 0.4, tz + t * 0.63, 0.064, 0.78, 0.064);
        const a = tx + j * 0.672,
          l = tz + t * 0.39;
        b(timber, a, 0.46, l, 0.44, 0.096, 0.43);
        b(timber, a + j * 0.19, 0.68, l, 0.062, 0.5, 0.44);
        for (const sx of [-0.15, 0.15])
          for (const sz of [-0.15, 0.15])
            b(iron, a + sx, 0.23, l + sz, 0.041, 0.44, 0.04);
        cyl(linen, tx + j * 0.248, 0.85, l, 0.135, 0.026);
      }
    cyl(accent, tx, 0.943, tz, 0.1, 0.2, 0.058);
    const q = front - 2.03;
    b(0xc0ad8e, x, 0.051, q, w * 0.61, 0.035, 2.32);
    for (let j of [-1, 1]) b(accent, x, 0.075, q + j, 1.92, 0.024, 0.064);
    soft(0x857663, left + 0.79, 0.32, q, 1.03, 0.54, 2.42);
    soft(0x9b8d7a, left + 0.39, 0.66, q, 0.26, 0.78, 2.37);
    for (let i of [-1, 0, 1]) {
      soft(0xc4b69c, left + 0.87, 0.56, q + i * 0.734, 0.784, 0.23, 0.69);
      soft(
        i === 0 ? accent : linen,
        left + 0.58,
        0.83,
        q + i * 0.718,
        0.234,
        0.48,
        0.63,
        0.095,
      );
    }
    for (let a of [-1, 1])
      soft(0xb1a48e, left + 0.81, 0.63, q + a * 1.14, 1, 0.48, 0.21);
    b(wood, x + 0.21, 0.4, q, 0.68, 0.084, 1.25);
    for (let j of [-1, 1])
      b(iron, x + 0.21, 0.236, q + j * 0.48, 0.6, 0.36, 0.069);
    b(accent, x + 0.14, 0.47, q - 0.2, 0.28, 0.05, 0.37);
    b(stone, right - 0.45, 0.85, q, 0.69, 1.7, 1.25);
    b(iron, right - 0.823, 0.49, q, 0.14, 0.85, 0.88);
    b(0xb9672e, right - 0.91, 0.4, q, 0.065, 0.285, 0.58);
    b(timber, right - 0.49, 1.48, q, 0.91, 0.12, 1.51);
  } else {
    for (let side of [-1, 1]) {
      const q = side === 1 ? front - 1.88 : back + 1.94;
      b(
        plaster,
        left + (w - 1.02) / 2,
        0.52,
        q - side * 1.72,
        w - 1.02,
        1.04,
        0.12,
      );
      b(accent, x, 0.05, q, Math.min(w - 0.55, 3.28), 0.04, 2.56);
      const twin = side === 1 && number !== "15";
      for (const j of twin ? [-0.635, 0.635] : [0]) {
        const a = x + j,
          bw = twin ? 0.99 : 1.85;
        b(timber, a, 0.306, q, bw, 0.43, 2.08);
        soft(linen, a, 0.624, q, bw, 0.31, 2.04);
        soft(0xfbf7e9, a, 0.81, q - side * 0.28, bw, 0.16, 1.49);
        soft(accent, a, 0.89, q - side * 0.738, bw + 0.02, 0.11, 0.44, 0.049);
        for (const i of twin ? [0] : [-0.43, 0.43])
          soft(0xfffaf3, a + i, 0.83, q + side * 0.715, 0.73, 0.23, 0.45, 0.11);
      }
      for (let j of [-1, 1]) {
        const a = x + j * 1.422;
        b(timber, a, 0.3, q + side * 0.72, 0.45, 0.6, 0.5);
        cyl(0x57432e, a, 0.83, q + side * 0.72, 0.038, 0.47);
        cyl(0xfce6b6, a, 1.04, q + side * 0.72, 0.161, 0.21, 0.11);
      }
    }
  }
  finish();
}
export function barn(root) {
  const { box: b, beam, finish } = kit(root);
  b(0x9d8b72, 5.415, -0.18, 2, 4.01, 0.35, 11.5);
  for (let x of [3.53, 7.3])
    for (let z of [-3.35, 1.9, 7.3]) b(0x705038, x, 0.8, z, 0.185, 1.6, 0.19);
  for (let z of [-3.35, 1.9, 7.3])
    beam(0x705038, [3.53, 1.5, z], [7.3, 1.5, z], 0.085);
  for (let i = 0; i < 5; i++)
    b(wood, 4.2, 0.25 + i * 0.202, -1, 1.25, 0.18, 2.6);
  finish();
}
