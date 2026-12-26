// Busca un recorrido fijo para el stand: node course.js [desde] [hasta]
const S = require('../src/sim.js'), { game, bots } = require('./balance.js');
const LEVELS = { primera: [1.5, 0.3], segunda: [1.25, 0.15], tercera: [1.0, 0.05], experto: [0.5, 0] };
const med = a => a.sort((x, y) => x - y)[a.length >> 1];

// Jugador cuidadoso que a veces coloca al azar. `who` cambia sus errores, no el recorrido.
function player(who, err) {
  const r = S.rng(who * 7919 + 13);
  return s => {
    if (r() >= err) return bots.cuidadosa(s);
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
  const a = rate(seed, 'primera', n, from); if (a.win >= 0.15 || a.t < 70) return null;
  const c = rate(seed, 'tercera', n, from); if (c.win < 0.7 || c.win > 0.95) return null;
  const b = rate(seed, 'segunda', n, from); if (b.win < 0.3 || b.win > 0.6) return null;
  const e = rate(seed, 'experto', n, from), top = e.score / maxScore(seed); if (top > 0.9) return null;
  return { a, b, c, e, top };
}
module.exports = { rate, check, maxScore, LEVELS };
if (require.main === module) {
  const from = +process.argv[2] || 1, to = +process.argv[3] || 300;
  for (let seed = from; seed <= to; seed++) {
    const r = check(seed, 24, 0) && check(seed, 150, 1000); // criba rápida y confirmación con otros jugadores
    if (r) console.log(`${seed} | 1.ª ${(r.a.win * 100).toFixed(0)}% ${r.a.t.toFixed(0)}s | 2.ª ${(r.b.win * 100).toFixed(0)}% | 3.ª ${(r.c.win * 100).toFixed(0)}% | experto ${(r.e.win * 100).toFixed(0)}% ${(r.top * 100).toFixed(0)}% del máximo | fugas 2.ª ${r.b.leaks.map(x => x.toFixed(1)).join('/')}`);
  }
}
