const test = require('node:test');
const assert = require('node:assert/strict');
const formation = require('../src/formation.js');

test('bugs pushed together fit their lane and stay clear of the lane label', () => {
  for (const height of [128, 200]) for (let count = 1; count <= 24; count++) {
    const bugs = Array.from({ length: count }, (_, id) => Object.freeze({ id, lane: 2, x: 6.5, type: 'normal' }));
    const layout = formation(Object.freeze(bugs), 118, height);
    assert.deepEqual(layout.map(p => p.bug), bugs);
    assert.equal(layout[0].x, 6.5 * 118);
    for (const [i, p] of layout.entries()) {
      assert.ok(Math.abs(p.offset) + 35 * p.scale + 2 <= height / 2);
      assert.ok(Math.ceil(p.x + 42 * p.scale - 1e-9) <= 6.5 * 118 + 76);
      for (const other of layout.slice(0, i)) {
        const distance = Math.hypot(p.x - other.x, p.offset - other.offset);
        assert.ok(distance >= 65 * p.scale);
      }
    }
  }
});

test('isolated bugs keep their positions regardless of other lanes or input order', () => {
  const bugs = [{ id: 2, lane: 1, x: 6, type: 'fast' }, { id: 1, lane: 0, x: 6, type: 'tank' }];
  const layout = formation(bugs, 118, 128);
  assert.deepEqual(layout, formation([...bugs].reverse(), 118, 128));
  assert.ok(layout.every(p => p.offset === 0 && p.x === 708));
});
