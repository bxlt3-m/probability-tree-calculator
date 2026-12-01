import { test } from "node:test";
import assert from "node:assert/strict";
import { Spring } from "../src/fx/spring.js";

test("a spring settles on its target", () => {
  const spring = new Spring(0, 0.34, 1);
  spring.t = 22;
  for (let i = 0; i < 120; i++) spring.step(0.016);
  assert.ok(spring.rest);
  assert.ok(Math.abs(spring.x - 22) < 0.05);
});

test("negative, zero or invalid time steps terminate (regression: infinite loop)", () => {
  const spring = new Spring(0, 0.34, 1);
  spring.t = 10;
  for (const dt of [-0.004, -1, 0, NaN, Infinity]) {
    spring.step(dt);
    assert.ok(Number.isFinite(spring.x));
  }
});
