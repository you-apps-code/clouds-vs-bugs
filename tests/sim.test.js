const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const S = require('../src/sim.js'), { game, bots } = require('../scripts/balance.js'), { rate } = require('../scripts/course.js');
const html = fs.readFileSync(path.join(__dirname, '../src/index.html'), 'utf8');
const COURSE = +html.match(/const COURSE = (\d+);/)[1];

test('same course and same moves give the same game', () => {
  const a = game(COURSE, bots.cuidadosa), b = game(COURSE, bots.cuidadosa);
  assert.deepEqual([a.score, a.t, a.lives], [b.score, b.t, b.lives]);
});

test('placing: new, merge up to the maximum level, swap and cooldown', () => {
  const s = S.create(COURSE);
  const put = type => { s.hand = type; s.cd = 0; return S.place(s, 0, 0); };
  assert.equal(put('ray'), 'new');
  assert.equal(S.place(s, 1, 0), null, 'not ready yet');
  assert.equal(put('ray'), 'merge');
  assert.equal(put('ray'), 'merge');
  assert.equal(put('ray'), null, 'already at the maximum level');
  assert.equal(put('snow'), 'swap');
  assert.equal(s.grid[0][0].level, 1);
});

test('doing nothing loses', () => assert.equal(game(COURSE, () => null).won, false));

test('the fixed course meets the targets for 1st, 2nd and 3rd plays', () => {
  const [a, b, c] = ['primera', 'segunda', 'tercera'].map(l => rate(COURSE, l, 200, 7000));
  assert.ok(a.win < 0.2 && a.t >= 70, `1st: ${a.win} ${a.t}`);
  assert.ok(b.win > 0.3 && b.win < 0.6, `2nd: ${b.win}`);
  assert.ok(c.win > 0.7 && c.win < 0.95, `3rd: ${c.win}`);
});

test('the page and all game scripts are local', () => {
  assert.doesNotMatch(html, /https?:\/\//);
  for (const [, file] of html.matchAll(/<script src="([^"]+)"/g)) {
    assert.match(file, /^[a-z]+\.js$/);
    assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '../src', file), 'utf8'), /https?:\/\//);
  }
});
