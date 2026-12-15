import * as T from "three";
import { flat, wall, wood, gravel } from "./build.js";

// The exterior batches have their transforms baked in metres. Sample the
// same drifts across adjoining triangles, independent of the tile UVs.
function snowGrain() {
  const size = 128,
    bytes = new Uint8Array(size * size);
  let seed = 127;
  for (let i = 0; i < bytes.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    bytes[i] = seed >>> 24;
  }
  const map = new T.DataTexture(bytes, size, size, T.RedFormat);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.generateMipmaps = true;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.needsUpdate = true;
  return map;
}

function coated(source, grain) {
  const m = source.clone();
  // Retain a little relief from grass and paving.
  m.normalScale.multiplyScalar(0.16);
  m.onBeforeCompile = (shader) => {
    shader.uniforms.snowGrain = { value: grain };
    const varying = "varying vec4 vSnow;\n";
    shader.vertexShader =
      varying +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
      vSnow = vec4(position, normal.y);`,
      );
    shader.fragmentShader =
      varying +
      "uniform sampler2D snowGrain;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
      vec3 p = vSnow.xyz;
      float slope = gl_FrontFacing ? vSnow.w : -vSnow.w;
      float drift = texture2D(snowGrain, p.xz / 96.).r * .52
                  + texture2D(snowGrain, p.xz / 23.).r * .32
                  + texture2D(snowGrain, p.xz / 3.5).r * .16;
      float settled = smoothstep(.44, .86, slope + .45 * (drift - .5));
      // The covered dining terrace stays dry beneath its own roof.
      if (p.y < 2.25 && abs(p.x + 1.2) < 2.43 && abs(p.z + 10.65) < 2.62)
        settled = 0.;
      vec3 snow = vec3(.76,.85,.96) * (.85 + .26 * drift);
      diffuseColor.rgb = mix(diffuseColor.rgb, snow, settled * (.91 + .09 * smoothstep(.2,.6,drift)));`,
      );
  };
  return m;
}

// Swap only exterior meshes. The cutaways reuse several of these materials.
export function snowCover(house, outside) {
  const surfaces = new Set([flat, wall, wood, gravel]);
  const meshes = [...house.children, ...outside.children]
    .filter((o) => surfaces.has(o.material) || o.material?.name === "meadow")
    .map((o) => [o, o.material]);
  const winter = new Map();
  let active = false,
    grain;
  return (enabled) => {
    if (active === enabled) return;
    active = enabled;
    for (const [mesh, source] of meshes) {
      if (enabled && !winter.has(source))
        winter.set(source, coated(source, (grain ??= snowGrain())));
      mesh.material = enabled ? winter.get(source) : source;
    }
  };
}
