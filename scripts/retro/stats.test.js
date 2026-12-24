// Run: node --test scripts/retro/stats.test.js
const test = require("node:test");
const assert = require("node:assert");
const { streaks, topLanguages } = require("./stats");
const days = (...c) => c.map((count, i) => ({ date: String(i), count }));

test("streak ending today", () => assert.deepStrictEqual(streaks(days(1, 0, 2, 3)), { current: 2, longest: 2 }));
test("an empty today does not end the streak", () => assert.deepStrictEqual(streaks(days(1, 1, 1, 0)), { current: 3, longest: 3 }));
test("two empty days end the streak", () => assert.deepStrictEqual(streaks(days(1, 1, 0, 0)), { current: 0, longest: 2 }));
test("no data", () => assert.deepStrictEqual(streaks([]), { current: 0, longest: 0 }));
test("languages are summed across repos and ranked", () => {
  const repo = (o) => ({ languages: { edges: Object.entries(o).map(([name, size]) => ({ size, node: { name } })) } });
  assert.deepStrictEqual(topLanguages([repo({ A: 10, B: 50 }), repo({ A: 40 }), repo({})], 1), [{ name: "A", pct: 50 }]);
});
