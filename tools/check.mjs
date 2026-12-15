import { chromium } from "playwright-core";
import assert from "node:assert/strict";

import { resolve } from "node:path";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const remote = process.argv[2];
const url = remote || "https://local.invalid/autreville-gites/";
const errors = [];
try {
  for (const [width, height] of [
    [1280, 820],
    [390, 844],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width === 390,
      isMobile: width === 390,
      reducedMotion: "reduce",
      timezoneId: width === 390 ? "America/New_York" : "Asia/Tokyo",
    });
    p.setDefaultTimeout(20000);
    p.on("console", (m) => {
      if (
        /GL_INVALID|WebGL: INVALID|THREE.WebGLProgram: Shader Error/.test(
          m.text(),
        )
      )
        errors.push(m.text());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url() + " " + r.status());
    });
    if (!remote)
      await p.route(
        "https://local.invalid/autreville-gites/**",
        async (route) => {
          const name =
            route.request().url().slice(url.length).split("?")[0] ||
            "index.html";
          assert(!name.includes(".."));
          await route.fulfill({ path: resolve("docs", name) });
        },
      );
    let delayed;
    if (!remote && width === 390)
      await p.route("**/gravel_floor_03_diff.webp", (r) => {
        delayed = r;
      });
    await p.goto(url, { waitUntil: "domcontentloaded" });
    await p.locator("#loading").waitFor({ state: "hidden" });
    if (!remote && width === 390) {
      assert(delayed, "the gravel texture should still be pending");
      await p.locator("#light").tap();
      assert(await p.locator("#daylight").isVisible());
      await p.locator("#hideSun").tap();
      await delayed.fallback();
      assert.deepEqual(
        await p.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .filter((e) => /nor_gl|heights.bin|region.webp/.test(e.name))
            .map((e) => e.name),
        ),
        [],
      );
    }
    const click = async (selector) => p.locator(selector).click();
    const text = (s) => p.locator(s).textContent();
    const units = [
      "L’Autre Maison",
      "Maison des Voisins",
      "Numéro 15",
      "Private gîte",
    ];
    async function checkEvidence(i, level) {
      await click("#detail .evidence");
      assert.equal(await text("#evidenceTitle"), units[i]);
      assert((await text("#evidence small")).startsWith(level));
      assert((await p.locator("#photos a").count()) >= 3);
      await click("#evidence .close");
      assert(await p.locator("#evidence").isHidden());
    }
    assert.equal(await p.locator("#pins button").count(), 4);
    assert(
      await p
        .locator("#model")
        .evaluate((c) => c.width > 0 && c.getContext("webgl2") !== null),
    );
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await click("#pins button:first-child");
    assert.equal(await text("#detail h2"), units[0]);
    for (let i = 0; i < 4; i++) {
      await click('[data-id="' + i + '"]');
      assert.equal(await text("#detail h2"), units[i]);
      await click("#detail .jump");
      assert.equal(
        await text("#detail .jump"),
        i === 3 ? "View building" : "View entrance",
      );
      await click("[data-v=ground]");
      assert.match(await text("#status"), /Illustrative/);
      assert.match(await text("#pins"), /Kitchen/);
      assert.equal(
        await p.locator("#pins button:visible").count(),
        i < 2 ? 3 : 2,
      );
      assert.equal((await text("#pins")).includes("WC"), i === 0);
      assert.equal((await text("#pins")).includes("Bathroom"), i === 1);
      await checkEvidence(i, "Ground floor");
      await click("#detail .jump");
      assert.match(await text("#pins"), /Bedroom 2/);
      assert.equal(await p.locator("#pins button:visible").count(), 3);
      await checkEvidence(i, "Upstairs");
      assert.match(await text("#pins"), i === 1 ? /WC/ : /Bathroom/);
      await click('[data-id="-1"]');
      assert.equal(await p.locator("#pins button").count(), 5);
      await click("[data-v=outside]");
    }
    await click("#in");
    await click("#out");
    await click("#home");
    await click("#light");
    assert.equal(
      await p.locator("#light").getAttribute("aria-expanded"),
      "true",
    );
    const date = p.locator("#date");
    await date.fill("2026-06-21");
    await click("#noon");
    assert.equal(await text("#readout"), "13:41");
    assert.match(await text("#solarAngle"), /64° high · S/);
    const shot = async () => p.locator("#model").screenshot();
    const summer = await shot();
    await click("[data-season=winter]");
    assert.equal(await date.inputValue(), "2026-12-21");
    assert.equal(await text("#readout"), "13:41");
    assert.equal(await text("#rise time"), "08:33");
    assert.equal(await text("#set time"), "16:42");
    await click("#noon");
    assert.equal(await text("#readout"), "12:38");
    assert.match(await text("#solarAngle"), /17° high · S/);
    assert(!summer.equals(await shot()));
    // Check visible snow near the season boundaries, with almost identical
    // solar angles and bare trees on either side. Ignore the sky and controls.
    async function snowFraction(iso) {
      await date.fill(iso);
      return p.evaluate(
        async (png) => {
          const image = new Image();
          image.src = "data:image/png;base64," + png;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 100;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(image, 0, 0, 100, 100);
          const { data } = ctx.getImageData(0, 44, 100, 36);
          let count = 0;
          for (let i = 0; i < data.length; i += 4) {
            const [red, green, blue] = data.subarray(i, i + 3);
            if (red > 128 && blue >= red && blue >= green) count++;
          }
          return count / 3600;
        },
        (await shot()).toString("base64"),
      );
    }
    const before = await snowFraction("2026-11-30");
    const december = await snowFraction("2026-12-01");
    const february = await snowFraction("2028-02-29");
    const after = await snowFraction("2028-03-01");
    assert(december > before + 0.1, `December snow: ${before} → ${december}`);
    assert(february > after + 0.1, `Spring thaw: ${february} → ${after}`);
    await date.fill("2026-12-21");
    await click("#rise");
    const morning = await shot();
    await click("#set");
    assert(!morning.equals(await shot()));
    await click("[data-season=spring]");
    await date.fill("2026-03-29");
    assert.equal(await p.locator("#time").getAttribute("max"), "1379");
    await click("[data-season=autumn]");
    await date.fill("2026-10-25");
    assert.equal(await p.locator("#time").getAttribute("max"), "1499");
    await p.locator("#time").press("Home");
    assert.equal(await text("#solarAngle"), "Night");
    await click("#play");
    await p.waitForFunction(
      () => Number(document.querySelector("#time").value) > 500,
    );
    await click("#play");
    assert.equal(
      await p.locator("#play").getAttribute("aria-pressed"),
      "false",
    );
    await click("#now");
    await click('[data-id="0"]');
    await click("#detail .jump");
    await click('[data-id="2"]');
    assert.equal(await text("#detail .jump"), "View entrance");
    assert(await p.locator("#daylight").isVisible());
    await click("[data-v=ground]");
    assert(await p.locator("#sunStudy").isHidden());
    await click("[data-v=outside]");
    await click("#light");
    await click("#hideSun");
    assert(await p.locator("#daylight").isHidden());
    await click("#tags");
    assert(await p.locator("#pins").isHidden());
    await click("#brand");
    await click("[data-v=land]");
    assert.match(await text("#detail"), /3,090/);
    await click("#detail .jump");
    assert.equal(await text("#detail .jump"), "Back to field");
    await click("#surroundings");
    assert.equal(
      await p.locator("[data-v=outside]").getAttribute("aria-current"),
      "true",
    );
    await p.locator("#pins button").first().waitFor({ state: "hidden" });
    assert(await p.locator("#detail").isHidden());
    const village = await shot();
    await click("#home");
    await p.locator("#pins button").first().waitFor({ state: "visible" });
    assert(!village.equals(await shot()));
    await click("#info");
    assert(await p.locator("#notes").isVisible());
    await p.keyboard.press("Escape");
    assert(await p.locator("#notes").isHidden());
    await click("#brand");
    assert.equal(await p.locator("#pins button:visible").count(), 4);
    assert.deepEqual(errors, []);
    console.log(
      width +
        "px passed: four gîtes, gardens, floors, area, controls, notes, seasonal solar simulation, snow cover",
    );
    if (!remote && width === 390) {
      await p.route("**/app.js*", (route) => route.abort());
      await p.reload({ waitUntil: "domcontentloaded" });
      await p.locator("#recovery button").waitFor();
      await p.locator("#info").tap();
      assert(await p.locator("#notes").isVisible());
    }
    await p.close();
  }
} finally {
  await browser.close();
}
