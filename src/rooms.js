import { gardenWindows } from "./rear.js";
import { kit, wood, stone } from "./build.js";
export const units = [
  {
    name: "L’Autre Maison",
    short: "L’Autre",
    number: "11",
    left: -11.75,
    right: -3.5,
    back: 2.15,
    front: 9.25,
    stairs: [7.54, 2.69, -1],
    door: -5.65,
    base: 0.58,
    accent: 0xb46c51,
    url: "https://www.natuurhuisje.be/vakantiehuisje/31928",
    outside:
      "A sheltered table, clipped hedge and pale shutters mark the entrance to No. 11.",
    ground:
      "The kitchen and sofa share the street windows. The sofa faces the stove beside the stone divider. The separate WC position is estimated.",
    upper:
      "The landing connects two bedrooms and a shower room with WC. The photos show a double and two singles. Their order is uncertain.",
    garden: [-6.58, 1.66, 11.65],
  },
  {
    name: "Maison des Voisins",
    short: "Voisins",
    number: "13",
    left: -3.5,
    right: 3.38,
    back: -4.85,
    front: 9.25,
    stairs: [4.48, 10.05, 1],
    door: 2.38,
    base: 0.38,
    accent: 0x788876,
    url: "https://www.natuurhuisje.be/vakantiehuisje/37931",
    outside:
      "Beside the barn doors. The covered terrace faces an enclosed gravel garden behind the house.",
    ground:
      "The stair faces the kitchen peninsula. The table leads into the lounge, with a glazed partition beyond. The shower and WC are downstairs.",
    upper:
      "Glazed doors frame one end of the double bedroom. The other has separate beds along the same wall. The upper WC position is estimated.",
    garden: [2.06, 1.4, -6.45],
  },
  {
    name: "Numéro 15",
    short: "Numéro 15",
    number: "15",
    left: 7.45,
    right: 11.75,
    back: -0.3,
    front: 9.25,
    stairs: [0.64, 2.62, 1],
    door: 8.42,
    base: 0.24,
    accent: 0x547078,
    url: "https://www.natuurhuisje.be/vakantiehuisje/31821",
    outside:
      "Through the small door beyond the barn. The white gable looks out over a gravel terrace and fruit trees.",
    ground:
      "Two windows frame the corner kitchen. The sofa faces the stove beside the stairs. The dining table is next to the garden doors.",
    upper:
      "Glazed doors connect the double bedroom and bathroom to the landing. The second room has twin beds under the eaves.",
    garden: [14, 0.98, 2],
  },
  {
    name: "Private gîte",
    short: "Private",
    number: "IV",
    left: -11.75,
    right: -3.5,
    back: -5.84,
    front: 2.15,
    stairs: [5.55, 2.56, 1],
    base: 1.04,
    accent: 0xc5934a,
    url: "https://www.sfeerboerderij.be/",
    outside:
      "The owners use this gîte on weekends. A rear location behind No. 11 could fit the windows. The entrance is unconfirmed.",
    ground:
      "Unlabelled seller photos suggest a table between the kitchen and stairs, with a stone hearth in the lounge. Attribution and entrance are uncertain.",
    upper:
      "The seller confirms two bedrooms. Their positions, bed types and even the bathroom floor remain uncertain.",
    garden: [-5.71, 1.62, -7.07],
  },
];
// Plan coordinates start at the rear left corner as seen from the street.
// The four envelopes and all dimensions are estimates. See INTERIORS.md.
export function rooms(root, unit, upper) {
  const { left, right, front, back, stairs, number, accent } = unit;
  const w = right - left,
    d = front - back;
  root.position.set(left, 0, back);
  const { box: b, soft, cyl, beam, finish } = kit(root);
  const plaster = 0xe6ddc8,
    timber = 0x8e5e3a,
    iron = 0x303733,
    linen = 0xf5ebd6;
  const pins = [];
  const label = (title, x, z) => pins.push([title, [left + x, 0.98, back + z]]);
  const [sx, sz, rise] = stairs;
  function slab(x1, z1, x2, z2) {
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2;
    b(0x513f33, x, -0.18, z, x2 - x1, 0.34, z2 - z1);
    b(
      upper ? wood : 0x777a72,
      x,
      -0.016,
      z,
      x2 - x1,
      0.055,
      z2 - z1,
      0,
      0,
      0,
      2.4,
    );
  }
  if (upper) {
    slab(0, 0, w, sz - 1.32);
    slab(0, sz + 1.32, w, d);
    slab(0, sz - 1.32, sx - 0.44, sz + 1.32);
    slab(sx + 0.44, sz - 1.32, w, sz + 1.32);
  } else {
    slab(0, 0, w, d);
    for (let i = 0.45; i < w; i += 0.57)
      b(0x555952, i, 0.016, d / 2, 0.012, 0.009, d);
    for (let i = 0.5; i < d; i += 0.57)
      b(0x555952, w / 2, 0.017, i, w, 0.009, 0.012);
  }
  // Segment openings are [centre, width, type]. Leave real gaps at thresholds.
  function wall(x1, z1, x2, z2, openings = [], material = plaster, h = 0.88) {
    const alongX = z1 === z2,
      start = alongX ? x1 : z1,
      end = alongX ? x2 : z2;
    function strip(m, a, c, y, height, depth = 0.13) {
      if (c <= a) return;
      const mid = (a + c) / 2;
      b(
        m,
        alongX ? mid : x1,
        y,
        alongX ? z1 : mid,
        alongX ? c - a : depth,
        height,
        alongX ? depth : c - a,
      );
    }
    function solid(a, c) {
      strip(material, a, c, h / 2, h);
      strip(0xaf9678, a, c, h, 0.044, 0.15);
    }
    let from = start;
    for (const [center, width, type] of openings) {
      const a = center - width / 2,
        c = center + width / 2;
      solid(from, a);
      if (type === "window" || type === "glass") {
        const sill = type === "window" ? 0.61 : 0.11;
        strip(material, a, c, sill / 2, sill);
        strip(timber, a - 0.04, c + 0.04, sill, 0.06, 0.19);
        strip(timber, a, c, 1.33, 0.055, 0.07);
        const n = Math.max(1, Math.round(width / 0.55));
        for (let i = 0; i <= n; i++) {
          const v = a + (i * width) / n;
          strip(
            timber,
            v - 0.023,
            v + 0.023,
            (1.33 + sill) / 2,
            1.33 - sill,
            0.062,
          );
        }
        if (type === "glass") strip(0xe9e3ce, a, c, 0.67, 0.034, 0.052);
      } else {
        strip(0xdac7a4, a, c, 0.045, 0.05, 0.27);
        for (const v of [a, c])
          strip(timber, v - 0.035, v + 0.035, 0.53, 1.06, 0.16);
      }
      from = c;
    }
    solid(from, end);
  }
  const frontDoors = upper
    ? {
        11: [
          [2.26, 1, "window"],
          [4.52, 1, "window"],
        ],
        13: [[3.26, 1.15, "window"]],
      }
    : {
        11: [
          [1.06, 0.61, "window"],
          [2.26, 0.98, "window"],
          [4.52, 0.98, "window"],
          [6.1, 1],
        ],
        13: [
          [3.26, 1.15, "window"],
          [5.88, 1],
        ],
        15: [
          [0.97, 0.92],
          [2.58, 0.68, "window"],
        ],
      };
  wall(0, d - 0.07, w, d - 0.07, frontDoors[number], stone, 0.72);
  const garden = upper
    ? gardenWindows
        .filter((o) => o.wall === back && o.x > left && o.x < right)
        .map((o) => [o.x - left, o.width, "window"])
    : number === "13"
      ? [[4.49, 1.22]]
      : number === "IV"
        ? [
            [2.62, 1.14],
            [5.61, 0.21, "window"],
          ]
        : [];
  wall(0, 0.07, w, 0.07, garden, stone);
  wall(
    0.07,
    0,
    0.07,
    d,
    number === "11" && !upper ? [[2.99, 0.63, "window"]] : [],
  );
  wall(
    w - 0.07,
    0,
    w - 0.07,
    d,
    number === "15"
      ? upper
        ? [[2.8, 1.06, "window"]]
        : [
            [3.3, 1.86],
            [6.99, 0.79, "window"],
          ]
      : [],
  );
  for (let j = 0; j < 11; j++) {
    const h = (j + 1) * 0.103;
    b(
      timber,
      sx,
      upper ? h - 1.21 : h / 2,
      sz + rise * (j - 5) * 0.24,
      0.875,
      upper ? 0.095 : h,
      0.238,
    );
  }
  for (const sign of [-1, 1]) {
    const x = sx + sign * 0.46;
    for (let j = 0; j <= 4; j++) {
      const y = upper ? 0 : 0.211 * j;
      b(iron, x, 0.34 + y, sz + rise * (j - 2) * 0.64, 0.04, 0.68, 0.04);
    }
    beam(
      iron,
      [x, 0.68, sz - rise * 1.28],
      [x, upper ? 0.68 : 1.524, sz + rise * 1.28],
      0.034,
    );
  }
  if (upper)
    beam(
      iron,
      [sx - 0.46, 0.68, sz - rise * 1.28],
      [sx + 0.46, 0.68, sz - rise * 1.28],
      0.034,
    );
  // Orient furniture by quarter turns. At zero its front faces the street.
  function at(x, z, turn) {
    const angle = (turn * Math.PI) / 2,
      c = Math.cos(angle),
      s = Math.sin(angle);
    const point = (a, y, q) => [x + c * a + s * q, y, z - s * a + c * q];
    return {
      box: (m, a, y, q, ...size) => b(m, ...point(a, y, q), ...size, angle),
      pad: (m, a, y, q, l, h, t, r = 0.07) =>
        soft(m, ...point(a, y, q), l, h, t, r, angle),
      round: (m, a, y, q, ...size) => cyl(m, ...point(a, y, q), ...size),
    };
  }
  function bath(x, z, turn, shower = true) {
    const { box, pad, round } = at(x, z, turn);
    const length = shower ? 2.36 : 1.5;
    label(shower ? "Bathroom" : "WC", x, z);
    box(0xb3b6a9, 0, 0.045, 0, 1.64, 0.07, length);
    for (const a of [-1, 1])
      box(plaster, a * 0.82, 0.52, 0, 0.12, 1.04, length);
    box(plaster, 0, 0.52, -length / 2, 1.64, 1.04, 0.12);
    box(plaster, -0.46, 0.52, length / 2, 0.72, 1.04, 0.12);
    pad(linen, -0.44, 0.27, 0.12, 0.44, 0.44, 0.61, 0.16);
    pad(0x797f76, -0.44, 0.5, 0.17, 0.27, 0.032, 0.32);
    box(timber, 0.49, 0.41, 0, 0.46, 0.66, 0.68);
    round(linen, 0.47, 0.78, 0, 0.18, 0.16, 0.21);
    if (shower) {
      box(0xdeebe7, 0, 0.105, -0.75, 1.46, 0.04, 0.7);
      box(0x96afa9, -0.35, 0.62, -0.42, 0.78, 0.98, 0.042);
      round(iron, -0.45, 1.17, -0.9, 0.13, 0.06);
    }
  }
  function counter(x, z, turn, n, hob, sink) {
    const { box, pad, round } = at(x, z, turn);
    for (let i = 0; i < n; i++) {
      const q = (i - (n - 1) / 2) * 0.6;
      box(wood, q, 0.47, 0, 0.586, 0.9, 0.61);
      box(iron, q, 0.76, 0.32, 0.25, 0.035, 0.03);
      if (i === hob) {
        box(iron, q, 0.976, 0, 0.58, 0.035, 0.5);
        box(iron, q, 0.48, 0.325, 0.54, 0.53, 0.03);
        for (const a of [-1, 1])
          for (const u of [-1, 1])
            round(0x888983, q + a * 0.14, 1, u * 0.127, 0.094, 0.022);
      }
      if (i === sink) {
        pad(0x87938c, q, 0.975, 0, 0.48, 0.035, 0.42);
        round(iron, q, 1.11, -0.24, 0.023, 0.32);
        box(iron, q, 1.26, -0.17, 0.04, 0.04, 0.17);
      }
    }
    box(0x4b504a, 0, 0.934, 0, n * 0.6 + 0.04, 0.062, 0.68);
  }
  function dining(x, z, turn) {
    const { box, round } = at(x, z, turn);
    box(wood, 0, 0.76, 0, 0.84, 0.09, 1.55);
    for (const j of [-1, 1])
      for (const k of [-1, 1]) {
        box(timber, j * 0.34, 0.38, k * 0.68, 0.058, 0.76, 0.058);
        const a = j * 0.67,
          q = k * 0.38;
        box(timber, a, 0.452, q, 0.41, 0.09, 0.43);
        box(timber, a + j * 0.19, 0.68, q, 0.058, 0.51, 0.43);
        for (const i of [-0.15, 0.15])
          for (const u of [-0.15, 0.15])
            box(iron, a + i, 0.23, q + u, 0.038, 0.44, 0.038);
        round(linen, j * 0.24, 0.818, q, 0.132, 0.024);
      }
    round(accent, 0, 0.899, 0, 0.1, 0.19, 0.06);
  }
  function sofa(x, z, turn, corner = false) {
    const { box, pad } = at(x, z, turn);
    box(0xc0ad8e, 0, 0.046, 0.98, 2.27, 0.032, 1.98);
    pad(0x766c61, 0, 0.32, 0, 2.42, 0.53, 0.93);
    pad(0x968673, 0, 0.65, -0.36, 2.4, 0.74, 0.23);
    for (const i of [-1, 0, 1]) {
      pad(0xc4b69c, i * 0.73, 0.56, 0.08, 0.69, 0.22, 0.74);
      pad(i === 0 ? accent : linen, i * 0.72, 0.83, -0.21, 0.62, 0.48, 0.23);
    }
    for (const i of [-1, 1]) pad(0x998975, i * 1.13, 0.56, 0, 0.18, 0.52, 0.96);
    box(wood, 0, 0.39, 1.2, 1.05, 0.072, 0.62);
    for (const i of [-1, 1]) box(iron, i * 0.4, 0.21, 1.2, 0.062, 0.34, 0.53);
    box(accent, 0.2, 0.45, 1.22, 0.32, 0.04, 0.21);
    if (corner) {
      pad(0x766c61, 1.56, 0.32, 0.68, 0.86, 0.53, 2.26);
      for (const i of [-1, 0, 1])
        pad(0xc4b69c, 1.54, 0.56, 0.67 + i * 0.74, 0.79, 0.22, 0.69);
      pad(0x968673, 1.9, 0.65, 0.66, 0.22, 0.74, 2.26);
    }
  }
  function hearth(x, z, turn) {
    const { box, round } = at(x, z, turn);
    box(stone, 0, 0.81, -0.13, 1.48, 1.62, 0.43);
    box(timber, 0, 1.36, -0.04, 1.64, 0.115, 0.63);
    const stove = number !== "13";
    box(iron, 0, 0.5, 0.16, stove ? 0.68 : 1, 0.81, stove ? 0.47 : 0.18);
    box(0xd67a34, 0, 0.46, stove ? 0.41 : 0.26, 0.49, 0.32, 0.04);
    if (stove) round(iron, 0, 1.25, 0.19, 0.095, 0.79);
  }
  function bed(x, z, turn, single = false) {
    const { box, pad, round } = at(x, z, turn);
    const width = single ? 0.94 : 1.67;
    box(accent, 0, 0.042, 0.14, width + 0.48, 0.04, 2.45);
    box(timber, 0, 0.29, 0, width, 0.46, 2.05);
    box(0x5d493c, 0, 0.63, -1, width + 0.09, 1.12, 0.09);
    pad(linen, 0, 0.59, 0, width, 0.29, 2.02);
    pad(0xfbf7e9, 0, 0.77, 0.28, width, 0.16, 1.48);
    pad(accent, 0, 0.86, 0.72, width + 0.02, 0.11, 0.44, 0.048);
    for (const i of single ? [0] : [-0.41, 0.41])
      pad(0xfffaf3, i, 0.82, -0.72, 0.73, 0.2, 0.45, 0.088);
    if (!single)
      for (const i of [-1.17, 1.17]) {
        box(timber, i, 0.3, -0.74, 0.44, 0.6, 0.49);
        round(iron, i, 0.82, -0.74, 0.032, 0.48);
        round(0xffe6bd, i, 1.03, -0.74, 0.16, 0.23, 0.1);
      }
  }
  if (!upper) {
    switch (number) {
      case "11":
        counter(0.49, 4.72, 1, 5, -1, 2);
        counter(1.74, 6.6, 2, 3, 2);
        dining(2.34, 4.46, 0);
        wall(3.43, 2.1, 3.43, 4.04, [], stone, 1.12);
        beam(timber, [3.43, 1.14, 3.98], [3.43, 1.94, 3.58], 0.07);
        cyl(0xbb653a, 2.34, 1.65, 4.46, 0.26, 0.32, 0.14);
        hearth(4.79, 2.9, 0);
        sofa(4.72, 6.37, 2);
        wall(6.26, 4.21, 6.26, 5.96, [
          [4.85, 1.02],
          [5.68, 0.53, "glass"],
        ]);
        bath(1, 1.16, 1, false);
        label("Kitchen", 1.58, 5.45);
        label("Living room", 4.87, 4.66);
        break;
      case "13":
        counter(0.5, 10.96, 1, 5, 3, 1);
        counter(1.72, 9.78, 0, 3);
        wall(0.16, 9.35, 2.67, 9.35, [], plaster, 1.1);
        dining(1.4, 8.21, 1);
        bath(5.53, 6.98, -1);
        sofa(0.77, 4.38, 1, true);
        hearth(6.34, 5.04, -1);
        // Window seat at the end of the sightline between kitchen and stair.
        b(wood, 3.26, 0.26, 13.59, 1.97, 0.46, 0.61);
        soft(linen, 3.26, 0.53, 13.59, 1.92, 0.12, 0.56);
        b(wood, 6.37, 0.41, 3.06, 0.6, 0.74, 1.28);
        b(iron, 6.37, 1.1, 3.06, 0.08, 0.63, 1.07);
        wall(0.14, 1.8, 6.74, 1.8, [
          [1.99, 3.58, "glass"],
          [4.49, 1.22],
          [5.91, 1.53, "glass"],
        ]);
        label("Kitchen", 1.71, 11.06);
        label("Living room", 2.63, 4.44);
        break;
      case "15":
        counter(2.88, 9.05, 2, 4, 3, 1);
        counter(3.81, 7.5, -1, 4);
        dining(2.75, 1.23, 1);
        hearth(0.53, 5.04, 1);
        sofa(2.91, 5.11, -1);
        label("Kitchen", 2.78, 8.07);
        label("Living room", 2.15, 4.4);
        break;
      case "IV":
        counter(0.48, 2.23, 1, 6, 2, 4);
        dining(2.98, 2.18, 0);
        for (let i = 0; i < 3; i++) {
          b(wood, 5.08, 0.34, 2.53 + i * 0.43, 0.07, 0.6, 0.406);
          cyl(iron, 5.03, 0.49, 2.58 + i * 0.43, 0.029, 0.035);
        }
        hearth(3.47, 5.6, 1);
        sofa(7.46, 5.38, -1);
        label("Kitchen", 1.44, 2.09);
        label("Living room", 5.91, 5.26);
        break;
    }
  } else if (number === "13") {
    wall(0.14, 5.54, w - 0.14, 5.54, [[3.12, 1]]);
    wall(0.14, 1.52, w - 0.14, 1.52, [
      [1.21, 1.97, "glass"],
      [3.12, 1.55],
      [5.3, 2.64, "glass"],
    ]);
    wall(0.14, 8.4, 3.78, 8.4, [[3.12, 1]]);
    wall(3.78, 8.4, 3.78, 13.96);
    bed(1.52, 3.45, 1);
    bed(1.5, 9.94, 1, true);
    bed(1.5, 12.34, 1, true);
    bath(5.83, 7.34, -1, false);
    label("Bedroom 1", 2.35, 3.06);
    label("Bedroom 2", 1.7, 11.16);
  } else if (number === "15") {
    wall(1.16, 0.14, 1.16, 2.7);
    wall(1.16, 2.7, w - 0.14, 2.7, [[2.68, 1.55]]);
    // Folded leaves at the two sides of the bedroom opening.
    for (const a of [1.89, 3.47])
      wall(a, 2.7, a, 3.45, [[3.075, 0.74, "glass"]]);
    wall(0.14, 6.42, w - 0.14, 6.42, [[1.41, 1.04]]);
    bed(2.66, 1.22, 0);
    bath(3.25, 5.04, 2);
    for (const x of [1.32, 2.72]) bed(x, 8.06, 2, true);
    label("Bedroom 1", 2.72, 1.35);
    label("Bedroom 2", 2.1, 8.08);
  } else if (number === "11") {
    wall(0.14, 3.18, 6.84, 3.18, [
      [2.58, 0.92],
      [4.19, 0.92],
    ]);
    wall(3.36, 3.18, 3.36, d - 0.14);
    wall(6.84, 3.18, 6.84, 4.25);
    wall(6.84, 4.25, w - 0.14, 4.25);
    for (const x of [1.05, 2.42]) bed(x, 5.48, 2, true);
    bed(5.14, 5.52, 2);
    bath(1.39, 1.44, 1);
    label("Bedroom 1", 5.13, 5.15);
    label("Bedroom 2", 1.74, 5.15);
  } else {
    wall(0.14, 3.49, 3.73, 3.49);
    wall(3.73, 0.14, 3.73, d - 0.14, [
      [2.48, 0.96],
      [4.62, 0.96],
    ]);
    bed(1.48, 1.78, 1);
    bed(1.48, 5.21, 1);
    bath(7.15, 1.68, 0);
    label("Bedroom 1", 2.23, 1.78);
    label("Bedroom 2", 2.23, 5.21);
  }
  finish();
  return pins;
}
export function barn(root) {
  const { box: b, beam, finish } = kit(root);
  b(0x9d8b72, 5.415, -0.18, 2.2, 4.01, 0.35, 14.1);
  for (let x of [3.53, 7.3])
    for (let z of [-4.45, 2.2, 8.85]) b(0x705038, x, 0.8, z, 0.185, 1.6, 0.19);
  for (let z of [-4.45, 2.2, 8.85])
    beam(0x705038, [3.53, 1.5, z], [7.3, 1.5, z], 0.085);
  for (let i = 0; i < 5; i++)
    b(wood, 4.2, 0.25 + i * 0.202, -1, 1.25, 0.18, 2.6);
  finish();
}
