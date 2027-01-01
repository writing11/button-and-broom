"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../game/src/physics.js");

function stone(overrides) {
  return Object.assign(
    { id: 1, team: "you", x: 0, y: 0, vx: 0, vy: 0, r: 15, spin: 0, active: true },
    overrides || {}
  );
}

function runUntilStopped(stones, options) {
  for (let i = 0; i < 60 * 30 && !P.allStopped(stones); i++) {
    P.step(stones, 1 / 60, options);
  }
  assert.ok(P.allStopped(stones), "stones should come to rest");
}

test("a delivered stone slides and friction stops it", () => {
  const s = stone({ vy: -260 });
  runUntilStopped([s]);
  assert.ok(s.y < -900, "stone travelled up the sheet, y=" + s.y);
  assert.equal(s.vx, 0);
  assert.equal(s.vy, 0);
});

test("sweeping makes the same delivery travel farther", () => {
  const plain = stone({ id: 1, vy: -260 });
  const swept = stone({ id: 2, vy: -260 });
  runUntilStopped([plain]);
  runUntilStopped([swept], { sweepingId: 2 });
  assert.ok(swept.y < plain.y - 150, "swept " + swept.y + " vs plain " + plain.y);
});

test("handle rotation curls the stone sideways", () => {
  const left = stone({ id: 1, vy: -260, spin: -1 });
  const right = stone({ id: 2, vy: -260, spin: 1 });
  runUntilStopped([left]);
  runUntilStopped([right]);
  assert.ok(left.x < -5, "left handle curls left, x=" + left.x);
  assert.ok(right.x > 5, "right handle curls right, x=" + right.x);
});

test("a head-on hit transfers momentum to the target stone", () => {
  const shooter = stone({ id: 1, x: 0, y: 0, vy: -320 });
  const target = stone({ id: 2, team: "ai", x: 0, y: -200 });
  runUntilStopped([shooter, target]);
  assert.ok(target.y < -260, "target was driven back, y=" + target.y);
  assert.ok(shooter.y > target.y, "shooter stays behind the target");
});

test("stones never interpenetrate after a glancing hit", () => {
  const a = stone({ id: 1, x: 0, y: 0, vx: 40, vy: -300 });
  const b = stone({ id: 2, team: "ai", x: 18, y: -160 });
  runUntilStopped([a, b]);
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  assert.ok(dist >= a.r + b.r - 0.001, "distance " + dist);
});

test("scoring counts only stones beating the opponent's best", () => {
  const house = { x: 0, y: 0, r: 92 };
  const stones = [
    stone({ id: 1, team: "you", x: 5, y: 0 }),
    stone({ id: 2, team: "you", x: 30, y: 0 }),
    stone({ id: 3, team: "ai", x: 55, y: 0 }),
    stone({ id: 4, team: "you", x: 70, y: 0 }),
  ];
  assert.deepEqual(P.scoreEnd(stones, house), { team: "you", points: 2, closest: -10 });
});

test("a blank end scores nobody", () => {
  const house = { x: 0, y: 0, r: 92 };
  const stones = [stone({ x: 300, y: 300 }), stone({ id: 2, team: "ai", x: -300, y: 0 })];
  assert.deepEqual(P.scoreEnd(stones, house), { team: null, points: 0, closest: null });
});

test("inactive stones are ignored by physics and scoring", () => {
  const gone = stone({ id: 1, team: "ai", x: 0, y: 0, active: false });
  const live = stone({ id: 2, team: "you", x: 40, y: 0 });
  const result = P.scoreEnd([gone, live], { x: 0, y: 0, r: 92 });
  assert.equal(result.team, "you");
  assert.equal(result.points, 1);
});
