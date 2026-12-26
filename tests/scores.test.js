const test = require('node:test');
const assert = require('node:assert/strict');
const Scores = require('../src/scores.js');

test('existing scores and initials survive a round trip, ignoring invalid rows', () => {
  const values = [0, 2048, { score: 17, name: 'a!bcD' }, -1, null, {}, '90'];
  const rows = Scores.decode(values);
  assert.deepEqual(rows, [{ score: 0, name: '' }, { score: 2048, name: '' }, { score: 17, name: 'ABC' }]);
  assert.deepEqual(Scores.decode(JSON.parse(JSON.stringify(rows))), rows);
  assert.deepEqual(Scores.decode({}), []);
  assert.equal(Scores.initials('12?!'), '');
});

test('daily scores import once, in chronological order, for the current course only', t => {
  const key = Scores.key(320);
  const storage = new Map([
    [key + '-2026-12-10', '[{"name":"new","score":100}]'],
    [key + '-2026-12-9', '[80,{"name":"old","score":100}]'],
    [key + '-2026-11-3', 'invalid'],
    [Scores.key(3200) + '-2026-12-9', '[200]'],
    ['nubes-bugs-v3-320-2026-12-9', '[300]']
  ]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    length: storage.size, key: i => [...storage.keys()][i],
    getItem: name => storage.get(name) ?? null, setItem: (name, value) => storage.set(name, value)
  } });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  const rows = Scores.load(key);
  assert.deepEqual(rows.map(row => row.score), [80, 100, 100]);
  assert.deepEqual(Scores.top(rows).map(row => row.name), ['OLD', 'NEW', '']);
  Scores.save(key, Scores.append(rows, 42));
  assert.deepEqual(Scores.load(key).map(row => row.score), [80, 100, 100, 42]);
});

test('equal scores stay in play order and signing a run does not duplicate it', () => {
  let rows = Scores.append([], 500);
  rows = Scores.append(rows, 500);
  rows.at(-1).name = 'ABC';
  assert.deepEqual(Scores.top(rows), [{ score: 500, name: '' }, { score: 500, name: 'ABC' }]);
  assert.equal(Scores.append(rows, 600).at(-1).name, '');
});

test('a long history keeps the top ten and recent runs with bounded storage', () => {
  let rows = [];
  for (let i = 0; i < 1000; i++) {
    rows = Scores.append(rows, 1000 - i);
    assert.ok(rows.length <= 60);
  }
  assert.deepEqual(Scores.top(rows).map(row => row.score), [1000,999,998,997,996,995,994,993,992,991]);
  assert.deepEqual(rows.slice(-6).map(row => row.score), [6,5,4,3,2,1]);
  rows = Scores.append(rows, 1500);
  assert.equal(Scores.top(rows)[0], rows.at(-1));
});
