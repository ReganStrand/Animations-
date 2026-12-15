import { test } from "node:test";
import assert from "node:assert/strict";
import { easeOutExpo, easeInExpo, progress } from "../src/style/easing.ts";

test("easeOutExpo hits its endpoints and front-loads the move", () => {
  assert.equal(easeOutExpo(0), 0);
  assert.equal(easeOutExpo(1), 1);
  assert.ok(easeOutExpo(0.5) > 0.9);
});

test("easeInExpo hits its endpoints and back-loads the move", () => {
  assert.equal(easeInExpo(0), 0);
  assert.equal(easeInExpo(1), 1);
  assert.ok(easeInExpo(0.5) < 0.1);
});

test("progress is clamped to 0..1 around its window", () => {
  assert.equal(progress(5, 10, 10, easeOutExpo), 0);
  assert.equal(progress(25, 10, 10, easeOutExpo), 1);
  assert.ok(progress(15, 10, 10, easeOutExpo) > 0.9);
});
