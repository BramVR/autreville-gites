import {
  atClock,
  localDate,
  localTime,
  seasonFor,
  solarDay,
  sunPosition,
} from "./solar.js";
const $ = (q) => document.querySelector(q);
const presets = {
  spring: "04-21",
  summer: "06-21",
  autumn: "10-21",
  winter: "12-21",
};
const stamp = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "short",
});
export function daylight(onChange, onResize) {
  const toggle = $("#light"),
    panel = $("#daylight"),
    range = $("#time"),
    date = $("#date"),
    play = $("#play");
  let day,
    minute,
    playing = false,
    start = 0,
    last = 0,
    from = 0,
    resume = false;
  const timeAt = (m) => localTime(day.start + m * 60000);
  function pause() {
    playing = false;
    resume = false;
    play.setAttribute("aria-pressed", "false");
    play.setAttribute("aria-label", "Play daylight");
    play.title = "Play daylight";
  }
  function setMinute(value) {
    minute = Math.max(0, Math.min(day.length - 1, Math.round(value)));
    const sample = sunPosition(day, minute),
      { altitude, azimuth, instant } = sample;
    const time = timeAt(minute);
    range.value = minute;
    range.setAttribute("aria-valuetext", time + " in France");
    $("#readout").textContent = time;
    $("#summary").textContent = stamp.format(instant) + " · " + time;
    const dir = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][
      Math.round(azimuth / 45) % 8
    ];
    $("#solarAngle").textContent =
      altitude > 0
        ? Math.round(altitude) + "° high · " + dir
        : altitude > -6
          ? "Twilight"
          : "Night";
    const x = (minute / day.length) * 500;
    $("#cursor").setAttribute("x1", x);
    $("#cursor").setAttribute("x2", x);
    $("#orb").setAttribute("cx", x);
    $("#orb").setAttribute("cy", yAt(altitude));
    onChange(sample, day.date);
  }
  function yAt(altitude) {
    return 34 - Math.max(0, altitude) * 0.43;
  }
  function setDay(iso, time) {
    pause();
    day = solarDay(iso);
    date.value = iso;
    range.max = day.length - 1;
    const season = seasonFor(iso);
    for (const b of panel.querySelectorAll("[data-season]"))
      b.setAttribute("aria-pressed", b.dataset.season === season);
    const duration = day.set - day.rise;
    $("#duration").textContent =
      Math.floor(duration / 60) +
      "h " +
      String(duration % 60).padStart(2, "0") +
      "m daylight";
    for (const key of ["rise", "noon", "set"])
      $("#" + key + " time").textContent = timeAt(day[key]);
    let path = "";
    for (let i = day.rise; i <= day.set; i += 5) {
      const v = sunPosition(day, i);
      path +=
        (path ? "L" : "M") +
        ((i / day.length) * 500).toFixed(2) +
        " " +
        yAt(v.altitude).toFixed(2) +
        " ";
    }
    path += "L" + (day.set / day.length) * 500 + " 34";
    $("#arc").setAttribute("d", path);
    $("#sunfill").setAttribute("d", path + "Z");
    setMinute(atClock(day, time));
  }
  function open(flag) {
    panel.hidden = !flag;
    toggle.hidden = flag;
    toggle.setAttribute("aria-expanded", flag);
    if (!flag) pause();
    document.querySelector("main").classList.toggle("studying", flag);
    onResize();
  }
  toggle.onclick = () => {
    open(true);
    $("#hideSun").focus({ preventScroll: true });
  };
  $("#hideSun").onclick = () => {
    open(false);
    toggle.focus();
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden && !$("#notes").open) open(false);
  });
  for (const b of panel.querySelectorAll("[data-season]"))
    b.onclick = () =>
      setDay(day.date.slice(0, 5) + presets[b.dataset.season], timeAt(minute));
  date.onchange = () => {
    if (date.value && date.validity.valid) setDay(date.value, timeAt(minute));
    else date.value = day.date;
  };
  date.onblur = () => {
    if (!date.value || !date.validity.valid) date.value = day.date;
  };
  range.oninput = () => {
    pause();
    setMinute(+range.value);
  };
  for (const key of ["rise", "noon", "set"])
    $("#" + key).onclick = () => {
      pause();
      setMinute(day[key]);
    };
  $("#now").onclick = () => {
    const now = new Date();
    setDay(localDate(now), localTime(now));
    setMinute(Math.floor((+now - day.start) / 60000));
  };
  play.onclick = () => {
    if (playing) {
      pause();
      resume = true;
      return;
    }
    playing = true;
    start = performance.now();
    last = 0;
    from = resume ? minute : day.rise;
    resume = false;
    play.setAttribute("aria-pressed", "true");
    play.setAttribute("aria-label", "Pause daylight");
    play.title = "Pause daylight";
    setMinute(from);
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  function tick(now) {
    if (!playing || now - last < 65) return;
    last = now;
    const m = from + ((now - start) / 24000) * (day.set - day.rise);
    setMinute(Math.min(day.set, m));
    if (minute >= day.set) pause();
  }
  function reset() {
    setDay(localDate(new Date()).slice(0, 5) + presets.summer, "16:00");
    open(false);
  }
  return { tick, reset, pause, close: () => open(false) };
}
