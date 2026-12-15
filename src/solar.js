import { getTimes, getPosition } from "suncalc";

const latitude = 49.560874,
  longitude = 5.128732;
const zone = "Europe/Paris";
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: zone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const calendar = new Intl.DateTimeFormat("sv-SE", {
  timeZone: zone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
// Region preferences can override the order and separators of formatted dates.
function parts(formatter, d) {
  return Object.fromEntries(
    formatter.formatToParts(d).map(({ type, value }) => [type, value]),
  );
}
export function localDate(d) {
  const { year, month, day } = parts(calendar, d);
  return [year, month, day].join("-");
}
export function localTime(d) {
  const { hour, minute } = parts(clock, d);
  return (hour === "24" ? "00" : hour) + ":" + minute;
}
const minute = 60000;
// At UTC midnight Paris is always one or two hours ahead. Measure
// from local midnight so even the two 02:30s in October remain distinct.
function midnight(utc) {
  const hours = Number(localTime(utc).slice(0, 2));
  return utc - hours * 60 * minute;
}
export function solarDay(date) {
  const utc = Date.parse(date + "T00:00:00Z");
  const start = midnight(utc),
    end = midnight(utc + 86400000);
  const times = getTimes(new Date(utc + 12 * 3600000), latitude, longitude);
  const elapsed = (time) => Math.round((time - start) / minute);
  return {
    date,
    start,
    length: (end - start) / minute,
    rise: elapsed(times.sunrise),
    set: elapsed(times.sunset),
    noon: elapsed(times.solarNoon),
  };
}
export function atClock(day, time) {
  const [hours, minutes] = time.split(":").map(Number);
  const wall = hours * 60 + minutes;
  // A skipped spring time rolls forward, a repeated autumn time uses its first occurrence.
  for (const offset of [0, -60, 60])
    if (localTime(day.start + (wall + offset) * minute) === time)
      return wall + offset;
  return wall;
}
export function sunPosition(day, minutes) {
  const instant = new Date(day.start + minutes * minute);
  const { azimuth, altitude } = getPosition(instant, latitude, longitude);
  return { instant, azimuth, altitude };
}
export function direction(azimuth, altitude) {
  // Lambert-93 grid north is 1.545 degrees east of true north at the site.
  const a = ((azimuth - 1.54462447) * Math.PI) / 180,
    h = (altitude * Math.PI) / 180;
  const e = Math.sin(a) * Math.cos(h),
    n = Math.cos(a) * Math.cos(h);
  return [-0.342 * e - 0.94 * n, Math.sin(h), -0.94 * e + 0.342 * n];
}
export function seasonFor(date) {
  const m = +date.slice(5, 7);
  return ["winter", "spring", "summer", "autumn"][Math.floor((m % 12) / 3)];
}
