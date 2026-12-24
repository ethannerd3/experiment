// Run from repository root with node --test tests/islands.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const a = vm.runInNewContext(fs.readFileSync('islands.js', 'utf8') + ';archipelago');
const dist = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);

test('two resort islands plus wild islets', () => {
  assert.equal(a.islands.filter(i => i.resort).length, 2);
  assert.ok(a.islands.filter(i => !i.resort).length >= 3);
});
test('every island sits in open water with a channel around it', () => {
  for (const i of a.islands) {
    assert.ok(dist(i, a.lake) + i.r <= a.lake.r - 150, i.id + ' too close to the shore');
    assert.ok(i.inner < i.r, i.id + ' needs a sand band');
    for (const j of a.islands) {
      if (i !== j) assert.ok(dist(i, j) - i.r - j.r >= 150, i.id + ' crowds ' + j.id);
    }
  }
});
test('the lake stays clear of the city ring road and the south airport', () => {
  assert.ok(a.lake.z + a.lake.r < -800, 'north shore must be outside the city ring');
  assert.ok(a.lake.z - a.lake.r > -5260, 'south shore must stay north of South Bay airport');
  assert.ok(!a.inLake(650, -900) && !a.inLake(560, -1050) && !a.inLake(450, -920), 'mainland buildings stay on land');
});
test('open water is swimmable but not walkable; sand is the reverse', () => {
  const sea = { x: 700, z: -3200 + 1200 };
  assert.ok(a.isWater(sea.x, sea.z));
  assert.ok(!a.walkable(sea.x, sea.z));
  assert.ok(!a.isWater(0, -3200) && a.walkable(0, -3200));
  assert.ok(a.walkable(0, -500), 'mainland is walkable');
  assert.ok(!a.isWater(0, -500));
  assert.equal(a.surface(0, -3200), a.LAND_Y);
  assert.equal(a.surface(0, -500), 0);
});
test('every ferry stop is on a dock and every dock reaches land', () => {
  for (const s of a.stops) {
    assert.ok(a.dockAt(s.x, s.z), s.id + ' is not on a dock');
    assert.ok(a.walkable(s.x, s.z));
    assert.equal(a.surface(s.x, s.z), a.DECK_Y);
  }
  for (const d of a.docks) {
    // Walk along the dock outline: some point just outside it must be solid ground, or touch another dock.
    const cx = (d.x0 + d.x1) / 2, cz = (d.z0 + d.z1) / 2;
    const probes = [[d.x0 - 6, cz], [d.x1 + 6, cz], [cx, d.z0 - 6], [cx, d.z1 + 6]];
    const grounded = probes.some(([x, z]) => !a.inLake(x, z) || a.islandAt(x, z) || (a.dockAt(x, z) && a.dockAt(x, z) !== d));
    assert.ok(grounded, d.id + ' floats unattached');
  }
});
test('docks sit in water or on a beach, never inland', () => {
  for (const d of a.docks) {
    const far = [[d.x0, d.z0], [d.x1, d.z1], [d.x0, d.z1], [d.x1, d.z0]]
      .every(([x, z]) => a.inLake(x, z) ? a.islandAt(x, z, -40) === null : true);
    assert.ok(far, d.id + ' is buried inside an island');
  }
});
