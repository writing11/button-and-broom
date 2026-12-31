"use strict";
/*
 * Small, dependency-free curling physics used by the browser game and
 * exercised directly by the Node test suite. Coordinates are in sheet
 * units; velocities are units per second.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.CurlingPhysics = api;
})(typeof self !== "undefined" ? self : globalThis, function () {
  const DEFAULTS = {
    friction: 26,          // linear deceleration on unswept ice
    sweptFriction: 11,     // sweeping polishes the ice ahead of the stone
    curl: 7.5,             // lateral acceleration from handle rotation
    restitution: 0.92,     // granite-on-granite is lively but not perfect
    stopSpeed: 3.5,
  };

  function speed(stone) {
    return Math.hypot(stone.vx, stone.vy);
  }

  function isMoving(stone) {
    return speed(stone) > 0;
  }

  /*
   * Advance every stone by dt seconds. `sweepingId` is the id of the one
   * stone currently being swept (only the delivered stone can be swept).
   * Returns the number of collisions that happened during this step.
   */
  function step(stones, dt, options) {
    const opts = Object.assign({}, DEFAULTS, options || {});
    const sweepingId = opts.sweepingId == null ? null : opts.sweepingId;
    let collisions = 0;

    for (const stone of stones) {
      if (!stone.active) continue;
      let v = speed(stone);
      if (v <= 0) continue;

      const swept = stone.id === sweepingId;
      const decel = swept ? opts.sweptFriction : opts.friction;

      // Handle rotation curls the stone sideways; sweeping straightens it.
      if (stone.spin) {
        const curlAmount = opts.curl * stone.spin * (swept ? 0.35 : 1);
        const px = -stone.vy / v;
        const py = stone.vx / v;
        stone.vx += px * curlAmount * dt;
        stone.vy += py * curlAmount * dt;
        v = speed(stone);
      }

      const newSpeed = Math.max(0, v - decel * dt);
      if (newSpeed < opts.stopSpeed && decel * dt >= v - opts.stopSpeed) {
        // Let slow stones glide to a natural stop instead of snapping.
        if (newSpeed === 0) {
          stone.vx = 0;
          stone.vy = 0;
        } else {
          stone.vx *= newSpeed / v;
          stone.vy *= newSpeed / v;
        }
      } else {
        stone.vx *= newSpeed / v;
        stone.vy *= newSpeed / v;
      }

      stone.x += stone.vx * dt;
      stone.y += stone.vy * dt;
    }

    // Pairwise elastic collisions between equal-mass stones.
    for (let i = 0; i < stones.length; i++) {
      for (let j = i + 1; j < stones.length; j++) {
        const a = stones[i];
        const b = stones[j];
        if (!a.active || !b.active) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.r + b.r;
        const distSq = dx * dx + dy * dy;
        if (distSq === 0 || distSq >= minDist * minDist) continue;

        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;

        // Separate the overlap so stones never interpenetrate.
        const overlap = (minDist - dist) / 2;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;

        const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (relative < 0) {
          const impulse = (-(1 + opts.restitution) / 2) * relative;
          a.vx -= impulse * nx;
          a.vy -= impulse * ny;
          b.vx += impulse * nx;
          b.vy += impulse * ny;
          collisions++;
        }
      }
    }

    return collisions;
  }

  function allStopped(stones) {
    return stones.every((s) => !s.active || !isMoving(s));
  }

  /*
   * Curling scoring: only the team owning the stone closest to the button
   * scores, one point for each of its stones closer than the opponent's
   * best stone inside the house.
   */
  function scoreEnd(stones, house) {
    const inHouse = stones
      .filter((s) => s.active)
      .map((s) => ({ team: s.team, dist: Math.hypot(s.x - house.x, s.y - house.y) - s.r }))
      .filter((s) => s.dist <= house.r)
      .sort((a, b) => a.dist - b.dist);

    if (inHouse.length === 0) return { team: null, points: 0, closest: null };
    const winner = inHouse[0].team;
    let points = 0;
    for (const stone of inHouse) {
      if (stone.team !== winner) break;
      points++;
    }
    return { team: winner, points, closest: inHouse[0].dist };
  }

  return { DEFAULTS, speed, isMoving, step, allStopped, scoreEnd };
});
