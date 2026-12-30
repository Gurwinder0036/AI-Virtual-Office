import test from 'node:test';
import assert from 'node:assert/strict';
import { Pathfinder } from '../office/navigation/Pathfinder.js';

const bounds = { min_x: -10, max_x: 10, min_z: -10, max_z: 10 };

function pathClear(pf, path) {
  for (let i = 0; i < path.length - 1; i++) {
    assert.equal(pf.lineOfSight(path[i], path[i + 1]), true, `segment ${i} crosses an obstacle`);
  }
}

test('A* avoids a rectangular central obstacle', () => {
  const pf = new Pathfinder(bounds, [{ x: 0, z: 0, width: 4, depth: 4 }]);
  const path = pf.findPath({ x: -6, z: 0 }, { x: 6, z: 0 });
  assert.ok(path.length >= 3, 'path should route around the obstacle');
  assert.equal(path.at(-1).x, 6);
  pathClear(pf, path);
  for (const p of path) assert.equal(pf.isPointBlocked(p.x, p.z), false);
});

test('A* finds a route around a blocked corridor', () => {
  // Horizontal wall spanning x=-8..8 at z=0 with a gap on the right side.
  const pf = new Pathfinder(bounds, [
    { x: -5, z: 0, width: 10, depth: 1 }, // x -10..0 (seals left edge)
    { x: 3, z: 0, width: 6, depth: 1 },   // x 0..6, only passage x > 6.35
  ]);
  const path = pf.findPath({ x: -6, z: -5 }, { x: -6, z: 5 });
  assert.equal(pf.lineOfSight({ x: -6, z: -5 }, { x: -6, z: 5 }), false, 'direct route is blocked');
  assert.ok(path.length > 2, 'should not walk straight through corridor');
  assert.ok(path.some((p) => p.x > 6.3), 'should pass through opening near right side');
  pathClear(pf, path);
});

test('start and target on obstacles snap to safe free cells', () => {
  const pf = new Pathfinder(bounds, [{ x: 0, z: 0, width: 6, depth: 6 }]);
  const start = pf.nearestFreePoint(0, 0);
  const target = pf.nearestFreePoint(1, 1);
  assert.ok(start && target, 'snapped points must exist');
  assert.equal(pf.isPointBlocked(start.x, start.z), false);
  assert.equal(pf.isPointBlocked(target.x, target.z), false);
  const path = pf.findPath({ x: 0, z: 0 }, { x: 1, z: 1 });
  assert.ok(path.length > 0);
  pathClear(pf, path);
  for (const p of path) assert.equal(pf.isPointBlocked(p.x, p.z), false);
});

test('direct line of sight returns simple two-point path', () => {
  const pf = new Pathfinder(bounds, [{ x: 0, z: 0, width: 2, depth: 2 }]);
  const path = pf.findPath({ x: -5, z: 5 }, { x: 5, z: 5 });
  assert.equal(path.length, 2);
  assert.deepEqual(path[0], { x: -5, z: 5 });
  assert.deepEqual(path[1], { x: 5, z: 5 });
});

test('fully enclosed target yields empty path', () => {
  const pf = new Pathfinder(
    { min_x: -4, max_x: 4, min_z: -4, max_z: 4 },
    [{ x: 0, z: 0, width: 7, depth: 7 }]
  );
  const path = pf.findPath({ x: -3.5, z: -3.5 }, { x: 0, z: 0 });
  assert.equal(path.length, 0);
});
