const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { bots } = require('../scripts/balance.js');

// Exercise the actual game loop, input handlers and form without a real display.
// Keep the clock and storage isolated from any scores on the booth PC.
function station() {
  const elements = {}, data = new Map(), frames = [];
  const noop = () => {};
  const element = id => elements[id] ??= {
    style: {}, value: '', blur: noop, getContext: noop, contains: () => false,
    getAttribute: noop, setAttribute: noop,
    showModal() { this.open = true; }, close() { this.open = false; },
    addEventListener(type, handler) { this[type] = handler; }
  };
  let now = new Date(2026, 11, 26, 12).getTime();
  const context = vm.createContext({
    Date: class extends Date {
      constructor() { super(now); }
      static now() { return now; }
    },
    document: { getElementById: element },
    localStorage: { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) },
    location: { search: '', origin: 'null' }, URLSearchParams, matchMedia: () => element('landscape'),
    addEventListener: (type, handler) => element('window').addEventListener(type, handler),
    requestAnimationFrame: callback => frames.push(callback),
    move: bots.cuidadosa
  });
  const read = file => fs.readFileSync(path.join(__dirname, '../src', file), 'utf8');
  const run = script => vm.runInContext(script, context);
  for (const [, file, inline] of read('index.html').matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g))
    run(file ? read(file) : inline);
  return { elements, frames, run, elapse(ms) { now += ms; } };
}

test('the local leaderboard never starts a round and leaving requires confirmation', () => {
  const { elements, run } = station();
  const { leaders, back, play, exit, quit, resume, leave, c } = elements;
  leaders.click();
  c.pointerdown();
  assert.equal(run('mode'), 'leaders');
  back.click();
  assert.equal(run('mode'), 'title');
  play.click();
  run('advance(1)');
  exit.click();
  assert.equal(quit.open, true);
  const before = run('JSON.stringify(s)');
  c.pointerdown();
  run('advance(60)');
  assert.equal(run('JSON.stringify(s)'), before);
  resume.click();
  run('advance(1)');
  assert.ok(run('s.t') > 1.5);
  elements.window.keydown({ key: 'Escape', preventDefault() {} });
  assert.equal(quit.open, true);
  leave.click();
  assert.equal(quit.open, false);
  assert.equal(run('mode'), 'title');
  assert.equal(run('scores.length'), 0);
  play.click();
  assert.equal(run('s.t'), 0);
});

test('100 consecutive rounds alternate replay and idle reset without carrying over initials', () => {
  const { elements, frames, run, elapse } = station();
  const { c, result, initials, replay } = elements;
  const points = [];
  c.pointerdown();
  for (let i = 0; i < 100; i++) {
    assert.equal(run("mode === 'play' && !s.placed && !s.score && !s.over && s.lives === CFG.lives && !fx.length"), true);
    assert.equal(initials.value, '');
    const won = run(`(() => {
      for (let j = 0; mode === 'play' && j < 1800; j++) {
        if (${i % 2} && !s.cd) {
          const tile = move(s);
          if (tile) Sim.place(s, ...tile);
        }
        advance(0.1);
      }
      return s.won;
    })()`);
    assert.equal(won, Boolean(i % 2));
    assert.equal(result.hidden, false);
    points.push(run('s.score'));
    assert.equal(run('currentRun.name'), '');
    run('advance(1)');
    if (won) {
      initials.value = 'abc';
      initials.input();
      result.submit({ preventDefault() {} });
      assert.equal(run('Scores.load(scoreKey).at(-1).name'), 'ABC');
      replay.click();
    } else {
      elapse(20001);
      run('updateTimer()');
      assert.equal(run('mode'), 'title');
      c.pointerdown();
    }
    assert.equal(result.hidden, true);
    assert.equal(frames.length, 1);
  }
  assert.deepEqual(Array.from(run('Scores.top(Scores.load(scoreKey)).map(r => r.score)')),
    points.sort((a, b) => b - a).slice(0, 10));
  const key = run('scoreKey');
  elapse(86400000);
  assert.equal(run('Scores.key(seed)'), key);
  assert.equal(run('Scores.load(Scores.key(seed)).at(-1).name'), 'ABC');
});
