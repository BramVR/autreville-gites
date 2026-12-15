import { test } from "node:test";
import assert from "node:assert/strict";
import { rear } from "../src/rear.js";

test("the three photographed upper frames clear the snowy canopies and eaves", () => {
  assert.deepEqual(
    rear.map((b) => b.windows.length),
    [1, 2, 0],
  );
  // The rounded snow cap rises about 8 cm. The fascia hangs 17 cm below
  // the main roof centreline. Include both in a straight-on elevation.
  for (const bay of rear) {
    for (const { x, bottom, width, height } of bay.windows) {
      assert(x - width / 2 > bay.left && x + width / 2 < bay.right);
      assert(bottom > bay.awning.high + 0.08, `Sill intersects snow at x=${x}`);
      assert(
        bottom + height < bay.height - 0.17,
        `Frame behind fascia at x=${x}`,
      );
    }
  }
});
