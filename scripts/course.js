// Searches for a fixed booth course: node scripts/course.js [from] [to]
// Levels are [seconds per move, share of random moves]. They are assumptions, not player data.
const S = require('../src/sim.js'), { game, bots } = require('./balance.js');
const LEVELS = { first: [1.5, 0.3], second: [1.25, 0.15], third: [1.0, 0.05], expert: [0.5, 0] };
const med = a => a.sort((x, y) => x - y)[a.length >> 1];

// Careful player that sometimes places at random. `who` changes the mistakes, not the course.
function player(who, err) {
  const r = S.rng(who * 7919 + 13);
  return s => {
    if (r() >= err) return bots.careful(s);
    const o = [];
    for (let l = 0; l < S.LANES; l++) for (let c = 0; c < S.COLS; c++) if (S.canPlace(s, l, c)) o.push([l, c]);
    return o[Math.floor(r() * o.length)];
  };
}
const maxScore = seed => S.create(seed).spawns.reduce((a, b) => a + 3 * S.CFG.bug[b.type].pts, S.CFG.lives * S.CFG.lifeBonus);
function rate(seed, level, n, from = 0) {
  const [react, err] = LEVELS[level], g = [];
  for (let i = 0; i < n; i++) g.push(game(seed, player(from + i, err), react * (0.85 + 0.3 * i / n)));
  return { win: g.filter(s => s.won).length / n, t: med(g.map(s => s.t)), score: med(g.map(s => s.score)), leaks: [0, 1, 2].map(l => g.reduce((a, s) => a + s.leaks[l], 0) / n) };
}
function check(seed, n, from) {
  const a = rate(seed, 'first', n, from); if (a.win >= 0.15 || a.t < 70) return null;
  const c = rate(seed, 'third', n, from); if (c.win < 0.7 || c.win > 0.95) return null;
  const b = rate(seed, 'second', n, from); if (b.win < 0.3 || b.win > 0.6) return null;
  const e = rate(seed, 'expert', n, from), top = e.score / maxScore(seed); if (top > 0.9) return null;
  return { a, b, c, e, top };
}
module.exports = { rate, check, maxScore, LEVELS };
if (require.main === module) {
  const from = +process.argv[2] || 1, to = +process.argv[3] || 300;
  for (let seed = from; seed <= to; seed++) {
    const r = check(seed, 24, 0) && check(seed, 150, 1000); // quick filter, then confirm with other players
    if (r) console.log(`${seed} | 1st ${(r.a.win * 100).toFixed(0)}% ${r.a.t.toFixed(0)}s | 2nd ${(r.b.win * 100).toFixed(0)}% | 3rd ${(r.c.win * 100).toFixed(0)}% | expert ${(r.e.win * 100).toFixed(0)}% ${(r.top * 100).toFixed(0)}% of maximum | 2nd leaks ${r.b.leaks.map(x => x.toFixed(1)).join('/')}`);
  }
}
