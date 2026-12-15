import { test } from "node:test";
import assert from "node:assert/strict";
import {
  solarDay,
  atClock,
  localDate,
  localTime,
  direction,
  sunPosition,
  seasonFor,
} from "../src/solar.js";
test("French local solar events and sun altitude at the two solstices", () => {
  for (const [date, rise, noon, set, elevation] of [
    ["2026-06-21", "05:32", "13:41", "21:50", 63.9],
    ["2026-12-21", "08:33", "12:38", "16:42", 17.1],
  ]) {
    const d = solarDay(date);
    for (const [k, v] of [
      ["rise", rise],
      ["noon", noon],
      ["set", set],
    ])
      assert.equal(localTime(d.start + 60000 * d[k]), v);
    const p = sunPosition(d, d.noon);
    assert(Math.abs(p.azimuth - 180) < 0.3);
    assert(Math.abs(p.altitude - elevation) < 0.2);
    assert(sunPosition(d, 0).altitude < 0);
  }
});
test("French days include the skipped or repeated hour", () => {
  for (const [date, len] of [
    ["2026-03-29", 1380],
    ["2026-10-25", 1500],
    ["2028-02-29", 1440],
  ]) {
    const d = solarDay(date);
    assert.equal(d.length, len);
    assert.equal(localDate(d.start), date);
    assert.equal(localDate(d.start + len * 60000 - 1), date);
    for (const time of ["00:00", "01:56", "02:30", "03:21", "13:00", "23:59"]) {
      const when = d.start + atClock(d, time) * 60000;
      assert.equal(
        localTime(when),
        time === "02:30" && len === 1380 ? "03:30" : time,
      );
    }
  }
  assert.equal(seasonFor("2028-02-29"), "winter");
});
test("east illuminates the rear, west the entrance, south the white gable", () => {
  const east = direction(90, 0),
    west = direction(270, 0),
    south = direction(180, 0);
  // Reference vectors from independent WGS84 geodesics projected to EPSG:2154.
  for (const [v, x, z] of [
    [east, -0.36739, -0.93089],
    [west, 0.36739, 0.93089],
    [south, 0.93089, -0.36739],
  ]) {
    assert(Math.abs(v[0] - x) < 0.001);
    assert(Math.abs(v[2] - z) < 0.001);
  }
  assert(Math.abs(direction(0, 30)[1] - 0.5) < 0.0001);
});
