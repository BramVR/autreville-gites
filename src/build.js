import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const V = (...v) => new T.Vector3(...v);
let seed = 49285;
export function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
export const manager = new T.LoadingManager(),
  loader = new T.TextureLoader(manager);
export function texture(url) {
  let t = loader.load("assets/" + url);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function surface(name, boost = 1, normal = 0.7) {
  const map = texture(name + "_diff.webp"),
    normalMap = texture(name + "_nor_gl.webp");
  normalMap.colorSpace = T.NoColorSpace;
  return new T.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new T.Vector2(normal, normal),
    color: new T.Color(boost, boost, boost),
    side: T.DoubleSide,
  });
}
export const stone = surface("yellow_stone_wall", 1.45),
  roof = surface("clay_roof_tiles", 1.38),
  grass = surface("leafy_grass", 1.17, 0.45),
  gravel = surface("gravel_floor_03", 2.1),
  wall = surface("rustic_stone_wall_02", 1.42),
  wood = surface("oak_wood_planks", 1);
export const flat = new T.MeshStandardMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  roughness: 0.88,
});
// Batch static geometry by material while keeping the dimensions of each piece in metres.
export function kit(group) {
  const batches = new Map();
  function add(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed();
    if (!m.isMaterial) {
      const color = new T.Color(m),
        colors = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
      g.setAttribute("color", new T.BufferAttribute(colors, 3));
      m = flat;
    }
    if (!g.attributes.uv)
      g.setAttribute(
        "uv",
        new T.Float32BufferAttribute(
          new Float32Array(g.attributes.position.count * 2),
          2,
        ),
      );
    if (rx || ry || rz)
      g.applyMatrix4(
        new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, "YXZ")),
      );
    g.translate(x, y, z);
    if (!batches.has(m)) batches.set(m, []);
    batches.get(m).push(g);
  }
  function box(m, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0, tile = 3) {
    const g = new T.BoxGeometry(w, h, d);
    if (m.isMaterial) {
      let uv = g.attributes.uv;
      for (let i = 0; i < 24; i++)
        uv.setXY(
          i,
          (uv.getX(i) * (i < 8 ? d : w)) / tile,
          (uv.getY(i) * (i >= 8 && i < 16 ? d : h)) / tile,
        );
    }
    add(g, m, x, y, z, rx, ry, rz);
  }
  function soft(m, x, y, z, w, h, d, r = 0.075, rot = 0) {
    add(new RoundedBoxGeometry(w, h, d, 1, r), m, x, y, z, 0, rot);
  }
  function cyl(m, x, y, z, r, h, rt = r, n = 12) {
    add(new T.CylinderGeometry(rt, r, h, n), m, x, y, z);
  }
  function beam(m, a, b, r, rt = r, n = 8) {
    const v = V(...b).sub(V(...a)),
      pos = V(...a).addScaledVector(v, 0.5);
    const g = new T.CylinderGeometry(rt, r, v.length(), n);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize()),
    );
    add(g, m, ...pos);
  }
  function face(m, points, uv) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(points.flat(), 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv.flat(), 2));
    if (points.length === 4) g.setIndex([0, 1, 2, 2, 3, 0]);
    g.computeVertexNormals();
    add(g, m);
  }
  function finish(shadows = true) {
    for (const [m, gs] of batches) {
      const mesh = new T.Mesh(mergeGeometries(gs), m);
      mesh.castShadow = shadows;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    batches.clear();
  }
  return { add, box, soft, cyl, beam, face, finish };
}
