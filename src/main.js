import evidence from "./evidence.json";
import { makeSky } from "./sky.js";
import { daylight } from "./daylight.js";
import { direction, seasonFor } from "./solar.js";
import { snowCover } from "./snow.js";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { V, manager, lightMode } from "./build.js";
import { buildHouse } from "./house.js";
import { landscape, district } from "./grounds.js";
import { rooms, units, barn } from "./rooms.js";
const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)];
const canvas = $("#model"),
  detail = $("#detail"),
  loading = $("#loading"),
  pins = $("#pins"),
  stage = $("#stage");
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(38, 1, 0.12, 1800);
const options = { antialias: !lightMode, powerPreference: "default" };
const context = canvas.getContext("webgl2", options);
if (!context) {
  $("#loadMessage").textContent = "This view needs WebGL 2.";
  $("#recovery").hidden = false;
  throw new Error("WebGL 2 unavailable");
}
const render = new T.WebGLRenderer({ canvas, context, ...options });
canvas.addEventListener("webglcontextlost", () => {
  loading.hidden = false;
  $("#loadMessage").textContent = "3D rendering paused.";
  $("#recovery").hidden = false;
});
canvas.addEventListener("webglcontextrestored", () => {
  render.shadowMap.needsUpdate = true;
  invalidate();
});
render.shadowMap.enabled = true;
render.shadowMap.type = T.PCFShadowMap;
render.shadowMap.autoUpdate = false;
render.setPixelRatio(
  Math.min(window.devicePixelRatio, lightMode ? 1.25 : 1.65),
);
const controls = new OrbitControls(camera, canvas);
controls.enablePan = false;
controls.enableDamping = false;
controls.minDistance = 3;
controls.maxPolarAngle = 1.425;
const sky = new T.HemisphereLight(0xfff9ec, 0xd1dfde, 1.95),
  sun = new T.DirectionalLight(0xffeed3, 2.13);
sun.position.set(-23, 34, 26);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(lightMode ? 1024 : 2048);
Object.assign(sun.shadow.camera, {
  left: -28,
  right: 28,
  top: 28,
  bottom: -28,
  near: 1,
  far: 175,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = 0.026;
sun.shadow.bias = -0.00022;
scene.add(sky, sun);
const outside = new T.Group(),
  house = new T.Group(),
  land = new T.Group(),
  floor = [new T.Group(), new T.Group()];
const roomGroups = [];
function makeFloor(g, j) {
  const groups = units.map((u) => {
    const o = new T.Group();
    o.userData.labels = rooms(o, u, j);
    g.add(o);
    return o;
  });
  const shed = new T.Group();
  barn(shed);
  g.add(shed);
  groups.push(shed);
  const plane = new T.Mesh(
    new T.PlaneGeometry(200, 200),
    new T.ShadowMaterial({ opacity: 0.2 }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -0.37;
  plane.receiveShadow = true;
  g.add(plane);
  return groups;
}
scene.add(outside, house, land, ...floor);
const atmosphere = makeSky();
outside.add(atmosphere.dome);
const houseLight = buildHouse(house);
const season = landscape(outside);
const snow = snowCover(house, outside);
let currentDate, leafCover, solarSample, snowy;
const study = daylight((sample, date) => {
  solarSample = sample;
  if (currentDate !== date) {
    currentDate = date;
    snowy = seasonFor(date) === "winter";
    leafCover = season(date, snowy);
  }
  illuminate();
}, resize);
function illuminate() {
  const { altitude, azimuth } = solarSample;
  const smooth = T.MathUtils.smoothstep;
  const winter = view === "outside" && snowy;
  snow(winter);
  if (view === "outside") {
    const glow = smooth(altitude, -7, 4),
      day = smooth(altitude, 0, 20);
    const night = 1 - smooth(altitude, -5, 1.5);
    sun.position
      .set(...direction(azimuth, altitude))
      .normalize()
      .multiplyScalar(85);
    sun.color.set(0xff9148).lerp(new T.Color(0xfff1d8), day);
    sun.intensity =
      altitude > 0
        ? (0.4 + 2.35 * smooth(altitude, 0, 11)) * smooth(altitude, 0, 1.3)
        : 0;
    sky.color
      .set(0x99b7e9)
      .lerp(new T.Color(0xffecdf), glow)
      .lerp(new T.Color(winter ? 0xc3dcff : 0xfff9f1), day);
    sky.groundColor
      .set(0x7787aa)
      .lerp(new T.Color(winter ? 0xe7efff : 0xd1dfde), glow);
    sky.intensity = 0.41 + 0.68 * glow + 0.49 * day;
    const horizon = new T.Color(0x192844)
      .lerp(new T.Color(0xffba87), glow)
      .lerp(new T.Color(0xc0d9e7), day);
    scene.background = horizon;
    atmosphere.update(sun.position, horizon, glow, day, altitude);
    scene.fog = new T.Fog(
      horizon
        .clone()
        .lerp(new T.Color(winter ? 0xe6efff : 0xe4e4cc), day * 0.58),
      84,
      178,
    );
    houseLight(night, leafCover, winter);
  } else {
    scene.fog = null;
    scene.background = new T.Color(view === "land" ? 0xc2d6d7 : 0xe4ddca);
    sky.color.set(0xfff9ec);
    sky.groundColor.set(0xd1dfde);
    sky.intensity = 1.55;
    sun.position.set(-15, 38, 12);
    sun.color.set(0xffeed3);
    sun.intensity = 2.66;
    houseLight(0, 1);
  }
  render.shadowMap.needsUpdate = true;
  invalidate();
}
let view = "outside",
  selected = -1,
  labels = true,
  terrace = false,
  showInfo = true,
  active = [],
  moving = null,
  dirty = true;
let area;
function loadArea() {
  area ??= district(land)
    .then(invalidate)
    .catch(() => {
      area = null;
      if (land.visible)
        $("#status").textContent = "Area unavailable · Tap Area to retry";
    });
}
const nav = $("#units"),
  overview =
    '<svg viewBox="0 0 24 24"><path d="M2 12 12 3l10 9M5 10v11h14V10M10 21v-7h4v7"/></svg>';
nav.innerHTML =
  '<button data-id="-1" data-short="Estate">' +
  overview +
  "<span>Estate</span></button>" +
  units
    .map(
      (u, i) =>
        `<button data-id="${i}" data-short="${u.short}" aria-label="${u.name}"><b>${u.number}</b><span>${u.name}</span></button>`,
    )
    .join("");
const source = (u) =>
  `<a href="${u.url}" target="_blank" rel="noopener">${u.name} ↗</a>`;
$("#sources").innerHTML = units.map(source).join(" · ");
const mobile = () => innerWidth <= 840 && innerHeight > 560;
function invalidate() {
  dirty = true;
}
controls.addEventListener("change", invalidate);
controls.addEventListener("start", () => (moving = null));
function frame(now) {
  study.tick(now);
  if (moving) {
    const { start, a, b, from, to } = moving;
    let f = Math.min(1, (now - start) / 650);
    f = f * f * (3 - 2 * f);
    camera.position.lerpVectors(a, b, f);
    controls.target.lerpVectors(from, to, f);
    if (f === 1) moving = null;
    controls.update();
    dirty = true;
  }
  if (dirty && !context.isContextLost()) {
    if (scene.fog) {
      // Preserve contrast when the camera pulls back to include the village.
      const distance = controls.getDistance();
      scene.fog.near = Math.max(80, distance + 8);
      scene.fog.far = scene.fog.near + 113;
    }
    render.render(scene, camera);
    placeLabels();
    dirty = false;
    if (!context.isContextLost()) loading.hidden = true;
  }
}
render.setAnimationLoop(frame);
function resize() {
  const w = stage.clientWidth,
    h = stage.clientHeight;
  render.setSize(w, h, false);
  camera.aspect = w / h;
  camera.zoom =
    view === "outside" && !$("#daylight").hidden
      ? Math.max(
          0.56,
          1 -
            ($("#daylight").offsetHeight / h) *
              (mobile() && selected === -1 ? 0.18 : 0.84),
        )
      : 1;
  camera.updateProjectionMatrix();
  const info = !detail.hidden,
    compact = mobile();
  const dx = info && !compact ? (innerHeight <= 560 ? 110 : 135) : 0;
  const dy = info && compact ? detail.offsetHeight / 2 + 32 : compact ? 26 : 37;
  const expanded = view === "outside" && !$("#daylight").hidden;
  const top =
    expanded && innerHeight > 560 ? $("#daylight").offsetHeight + 14 : 0;
  camera.setViewOffset(
    w,
    h,
    expanded && innerHeight <= 560 ? -w * 0.16 : -dx,
    dy - top * 0.47,
    w,
    h,
  );
  invalidate();
}
const observer = new ResizeObserver(() => {
  resize();
  reset(false);
});
observer.observe(stage);
function reset(smooth = true) {
  const u = units[selected],
    inner = view === "ground" || view === "upper";
  let position, target;
  const scale = Math.max(1, (u ? 1.04 : 1.37) / Math.max(0.32, camera.aspect));
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  if (u && !inner && view !== "land") {
    const angle = terrace
      ? [0.3, Math.PI, 1.57, Math.PI][selected]
      : selected === 3
        ? Math.PI
        : 0;
    controls.minAzimuthAngle = angle - 1.23;
    controls.maxAzimuthAngle = angle + 1.23;
  }
  controls.maxDistance = view === "land" ? 595 : inner ? 110 : 195;
  controls.minDistance = view === "land" ? 46 : inner ? 3.2 : 3;
  controls.maxPolarAngle = view === "land" ? 0.95 : inner ? 1.12 : 1.46;
  if (view === "land") {
    target = V(31, 0, -10);
    position = V(66, 252, -22).multiplyScalar(Math.max(1, 1 / camera.aspect));
  } else if (inner) {
    target = u
      ? V((u.left + u.right) / 2, 0, (u.back + u.front) / 2)
      : V(0, 0, 2.2);
    const width = u ? u.right - u.left : 23.5,
      depth = u ? u.front - u.back : 14.1;
    const availableHeight =
      stage.clientHeight -
      (mobile() && !detail.hidden ? detail.offsetHeight + 155 : 132);
    const availableWidth =
      stage.clientWidth - (!mobile() && !detail.hidden ? 370 : 36);
    const distance =
      Math.max(
        ((width + depth * 0.09 + 0.9) * stage.clientHeight) /
          Math.max(145, availableWidth),
        ((depth + 1.55) * stage.clientHeight) / Math.max(180, availableHeight),
      ) /
      (2 * Math.tan((camera.fov * Math.PI) / 360));
    position = V(0.095, 1, 0.48)
      .normalize()
      .multiplyScalar(distance + depth * 0.17);
  } else if (!u) {
    target = V(0, 2.6, 2);
    position = V(-0.9, mobile() ? 12.5 : 5.4, 35).multiplyScalar(scale);
  } else if (terrace) {
    target = V(...u.garden);
    position = [
      V(2, 2.6, 4.35),
      V(-0.25, 0.72, -6.3),
      V(8.7, 2.8, -1.1),
      V(-0.5, 0.82, -5.8),
    ][selected].multiplyScalar(Math.min(scale, 1.18));
  } else if (selected === 3) {
    target = V(-7.1, 3.2, -5.84);
    position = V(1.7, 1.7, -11.9);
  } else {
    target = V(u.door, 2.62, 9.25);
    position = [
      V(0.5, 2.1, 8.7),
      V(2.6, 1.85, 8.9),
      V(-3.65, 1.74, 9.35),
      V(2.6, 3.2, 8.4),
    ][selected].multiplyScalar(Math.min(scale, 1.18));
  }
  position.add(target);
  if (smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    moving = {
      start: performance.now(),
      a: camera.position.clone(),
      b: position,
      from: controls.target.clone(),
      to: target,
    };
  } else {
    moving = null;
    controls.target.copy(target);
    camera.position.copy(position);
    controls.update();
  }
  invalidate();
}
function marker(name, pt, i, action) {
  const el = document.createElement("button");
  el.className = "pin";
  el.textContent = name;
  el.type = "button";
  if (i !== null) {
    el.ariaLabel = units[i].name;
    el.onclick = () => choose(i);
  } else if (action) el.onclick = action;
  else {
    el.classList.add("passive");
    el.tabIndex = -1;
  }
  pins.append(el);
  active.push({ el, p: V(...pt), streetDoor: i !== null && i !== 3 });
}
function placeLabels() {
  if (!labels) return;
  const w = stage.clientWidth,
    h = stage.clientHeight,
    placed = [];
  const wide =
    view === "outside" &&
    selected === -1 &&
    controls.getDistance() > Math.min(170, Math.max(90, 60 / camera.aspect));
  for (const { el, p, streetDoor } of active) {
    if (view === "outside" && selected === -1 && streetDoor) {
      p.z = camera.position.z < 2 ? 2.2 : 9.6;
      p.y = camera.position.z < 2 ? 7.6 : 2.5;
    }
    const v = p.clone().project(camera),
      x = ((v.x + 1) * w) / 2,
      y = ((1 - v.y) * h) / 2;
    el.hidden =
      wide ||
      v.z > 1 ||
      v.z < -1 ||
      x < 15 ||
      x > w - 15 ||
      y < 46 ||
      y > h - 63;
    if (el.hidden) continue;
    const l = el.offsetWidth / 2;
    const px = Math.max(l + 6, Math.min(w - 6 - l, x));
    let py = y;
    for (const item of placed)
      if (
        Math.abs(item.x - px) < l + item.width + 4 &&
        Math.abs(item.y - py) < 37
      )
        py = item.y - 40;
    el.style.left = px + "px";
    el.style.top = py + "px";
    placed.push({ x: px, y: py, width: l });
  }
}
function showEvidence(unit) {
  const panel = $("#evidence");
  const { note, photos } = evidence[unit.number][view];
  panel.querySelector("small").textContent =
    view === "ground"
      ? "Ground floor · Photo evidence"
      : "Upstairs · Photo evidence";
  $("#evidenceTitle").textContent = unit.name;
  panel.querySelector("p").textContent = note;
  $("#photos").replaceChildren(
    ...photos.map(([name, url]) => {
      const a = document.createElement("a");
      a.href = url;
      a.textContent = name;
      a.target = "_blank";
      a.rel = "noopener";
      return a;
    }),
  );
  $("#listing").innerHTML = "Full listing · " + source(unit);
  panel.showModal();
  panel.scrollTop = 0;
}
function updateScene(smooth = true) {
  const u = units[selected],
    inside = view === "ground" || view === "upper";
  outside.visible = view === "outside";
  house.visible = outside.visible || view === "land";
  land.visible = view === "land";
  if (land.visible) loadArea();
  floor.forEach((g, j) => {
    g.visible = view === (j ? "upper" : "ground");
    if (!g.visible) return;
    roomGroups[j] ??= makeFloor(g, j);
    roomGroups[j].forEach((o, i) => (o.visible = !u || i === selected));
  });
  if (!outside.visible) study.close();
  $("#sunStudy").hidden = !outside.visible;
  illuminate();
  $$("[data-v]").forEach((e) =>
    e.setAttribute("aria-current", view === e.dataset.v),
  );
  $$("[data-id]").forEach((e) =>
    e.setAttribute("aria-current", Number(e.dataset.id) === selected),
  );

  detail.hidden = !((u && showInfo) || (land.visible && showInfo));
  const close = '<button class="close" aria-label="Hide details">×</button>';
  if (!detail.hidden) {
    detail.innerHTML =
      close +
      (land.visible
        ? `<small>Autréville-Saint-Lambert</small><h2>The surroundings</h2><p>Meadow across the lane, farm buildings to the southeast. The seller leases a rear field. The dashed outline marks a possible match, ZA 174 (3,090 m²). Its identity and transfer are unconfirmed.</p><a href="https://www.google.com/maps/@49.560874,5.128732,19z/data=!3m1!1e3" target="_blank" rel="noopener">Google Maps ↗</a><button id="surroundings" class="evidence">3D surroundings</button><button class="jump">Whole village</button>`
        : `<small>${selected === 3 ? "Owner use · Illustrative" : "Gîte " + u.number + " · 2 bedrooms · 4 guests"}</small><h2>${u.name}</h2><p>${u[view]}</p>${inside ? '<button class="evidence" aria-haspopup="dialog">Photo evidence</button>' : `<a href="${u.url}" target="_blank" rel="noopener">${selected === 3 ? "Seller’s listing" : "Original photos"} ↗</a>`}<button class="jump">${inside ? (view === "ground" ? "See upstairs" : "See ground floor") : terrace ? (selected === 3 ? "View building" : "View entrance") : "View garden"}</button>`);
    if (land.visible)
      $("#surroundings").onclick = () => {
        changeView("outside");
        camera.position
          .copy(controls.target)
          .add(mobile() ? V(-18, 171, 66) : V(86, 141, 63));
        controls.update();
        invalidate();
      };
    if (inside)
      detail.querySelector(".evidence").onclick = () => showEvidence(u);
    detail.querySelector(".close").onclick = () => {
      showInfo = false;
      updateScene(false);
    };
    detail.querySelector(".jump").onclick = (e) => {
      if (land.visible) {
        const wide = e.currentTarget.textContent === "Whole village";
        e.currentTarget.textContent = wide ? "Back to field" : "Whole village";
        camera.position.copy(controls.target).add(V(50, wide ? 570 : 252, -20));
        moving = null;
        controls.update();
        invalidate();
      } else if (inside) changeView(view === "ground" ? "upper" : "ground");
      else {
        terrace = !terrace;
        updateScene(false);
      }
    };
  }
  $("#status").textContent = inside
    ? selected === 3
      ? "Illustrative · Private layout unverified"
      : "Photo study · Illustrative dimensions"
    : land.visible
      ? "IGN aerial imagery · Possible lease shown in gold"
      : selected === 3 && detail.hidden
        ? "Private gîte · Position unverified"
        : "";
  $("#hint").textContent = land.visible
    ? "Drag to orbit · Zoom to explore"
    : inside
      ? u
        ? "Estate shows all four gîtes"
        : "Select a gîte to isolate its rooms"
      : mobile()
        ? "Drag to orbit · Pinch to zoom"
        : "Drag to orbit · Scroll to zoom · Choose a gîte";
  pins.replaceChildren();
  active = [];
  if (land.visible) {
    marker("Farmhouse", [0, 8, 2], null, () => choose(-1));
    marker("Possible lease", [56, 0, -13], null);
    if (!mobile()) marker("Farm buildings", [23, 5, -62], null);
  } else if (!u) {
    for (const i of [0, 1, 2, 3]) {
      const t = units[i];
      marker(
        i === 3 ? "Private ?" : t.number,
        inside
          ? [(t.left + t.right) / 2, 1.4, (t.back + t.front) / 2]
          : i === 3
            ? [-9.8, 7.45, 0]
            : [t.door, 2.5, 9.6],
        i,
      );
    }
    if (inside) marker("Barn", [5.4, 1.5, 2], null);
  } else if (inside) {
    const level = view === "upper" ? 1 : 0;
    for (const [name, point] of roomGroups[level][selected].userData.labels)
      marker(name, point, null);
  }
  resize();
  reset(smooth);
}
function choose(i) {
  const change = view !== "outside" || terrace || i === 3 || selected === 3;
  selected = i;
  showInfo = true;
  terrace = terrace && i !== -1;
  if (view === "land") view = "outside";
  updateScene(!change && i !== -1);
}
function changeView(v) {
  view = v;
  showInfo = true;
  terrace = false;
  if (view === "land") selected = -1;
  updateScene(false);
}
$$("[data-id]").forEach((b) => (b.onclick = () => choose(+b.dataset.id)));
$$("[data-v]").forEach((b) => (b.onclick = () => changeView(b.dataset.v)));
$("#brand").onclick = () => {
  selected = -1;
  study.reset();
  labels = true;
  pins.hidden = false;

  $("#tags").setAttribute("aria-pressed", true);
  changeView("outside");
};
$("#home").onclick = () => reset();
function zoom(f) {
  moving = null;
  camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);
  controls.update();
  invalidate();
}
$("#in").onclick = () => zoom(0.78);
$("#out").onclick = () => zoom(1.28);
$("#tags").onclick = () => {
  labels = !labels;
  pins.hidden = !labels;
  $("#tags").setAttribute("aria-pressed", labels);
  invalidate();
};
$("#info").onclick = () => {
  study.pause();
  $("#notes").showModal();
};
$("#notes").onclick = (e) => {
  if (e.target === $("#notes") && !$("#notes").matches(":hover"))
    $("#notes").close();
};
canvas.onkeydown = (e) => {
  if (["+", "=", "-"].includes(e.key)) return zoom(e.key === "-" ? 1.21 : 0.81);
  if (!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  moving = null;
  const s = new T.Spherical().setFromVector3(
    camera.position.clone().sub(controls.target),
  );
  s.theta += e.key === "ArrowRight" ? 0.14 : e.key === "ArrowLeft" ? -0.14 : 0;
  s.phi = T.MathUtils.clamp(
    s.phi + (e.key === "ArrowUp" ? -0.1 : e.key === "ArrowDown" ? 0.1 : 0),
    0.01,
    controls.maxPolarAngle,
  );
  camera.position.setFromSpherical(s).add(controls.target);
  controls.update();
  invalidate();
};
manager.onProgress = invalidate;
study.reset();
updateScene(false);
