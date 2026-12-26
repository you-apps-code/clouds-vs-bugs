// Juega partidas con distintas estrategias: node balance.js [partidas]
const S = require('../src/sim.js');
const N = +process.argv[2] || 300;
const empty = s => { const o = []; for (let l = 0; l < 3; l++) for (let c = 0; c < 6; c++) if (S.canPlace(s, l, c)) o.push([l, c]); return o; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
// Daño por segundo que falta en un carril para parar lo que viene antes de que llegue.
const need = (s, l) => {
  let v = 0;
  s.bugs.forEach(b => { if (b.lane === l) v += b.hp / Math.max(1, b.x / S.CFG.bug[b.type].speed); });
  s.grid[l].forEach(k => { if (k && k.type === 'ray') v -= S.CFG.cloud.ray.dmg[k.level - 1] / S.CFG.cloud.ray.every; });
  return v;
};
const bots = {
  nada: () => null,
  azar: (s, r) => pick(r, empty(s)),
  'un carril': (s, r) => pick(r, empty(s).filter(p => p[0] === 1)),
  'carril bueno, casilla al azar': (s, r) => { const l = [0, 1, 2].sort((a, b) => need(s, b) - need(s, a))[0]; return pick(r, empty(s).filter(p => p[0] === l)); },
  'casilla buena, carril al azar': (s, r) => smart(s, Math.floor(r() * 3)),
  cuidadosa: s => smart(s, [0, 1, 2].sort((a, b) => need(s, b) - need(s, a))[0]),
};
function smart(s, l) {
  const cols = s.hand === 'ray' ? [0, 1, 2] : s.hand === 'snow' ? [3, 4] : [2, 3];
  const g = s.grid[l];
  const c = cols.find(c => !g[c]) ?? cols.find(c => g[c].type === s.hand && g[c].level < 3);
  if (c !== undefined) return [l, c];
  const f = [5, 4, 3, 2, 1, 0].find(c => S.canPlace(s, l, c));
  return f === undefined ? null : [l, f];
}
function game(seed, bot, react = 0.5) {
  const s = S.create(seed), r = S.rng(seed + 777); let wait = react;
  while (!s.over && s.t < 200) {
    if (s.cd <= 0) { wait -= S.STEP; if (wait <= 0) { const p = bot(s, r); if (p) S.place(s, ...p); wait = react; } }
    S.step(s); s.events.length = 0;
  }
  return s;
}
// Media de bugs en pantalla en cada tramo de 10 segundos.
function density(n = 100) {
  const sum = [], cnt = [];
  for (let i = 0; i < n; i++) {
    const s = S.create(1000 + i); let wait = 0.8;
    while (!s.over) {
      if (s.cd <= 0) { wait -= S.STEP; if (wait <= 0) { const p = bots.cuidadosa(s); if (p) S.place(s, ...p); wait = 0.8; } }
      S.step(s); s.events.length = 0;
      const k = Math.floor(s.t / 10); sum[k] = (sum[k] || 0) + s.bugs.length; cnt[k] = (cnt[k] || 0) + 1;
    }
  }
  return sum.map((v, k) => `${k * 10}s ${(v / cnt[k]).toFixed(1)}`).join(' | ');
}
module.exports = { game, bots };
if (require.main === module) {
  const med = a => a.sort((x, y) => x - y)[a.length >> 1];
  const rows = [...Object.entries(bots).map(([n, b]) => [n, b, 0.5]), ['cuidadosa, nivel del usuario (1,25 s)', bots.cuidadosa, 1.25], ['cuidadosa, 2 s', bots.cuidadosa, 2]];
  for (const [name, bot, react] of rows) {
    const g = Array.from({ length: N }, (_, i) => game(1000 + i, bot, react));
    console.log(name.padEnd(38), 'gana', (100 * g.filter(s => s.won).length / N).toFixed(0).padStart(3) + '%',
      '| dura', med(g.map(s => s.t)).toFixed(0).padStart(3) + 's', '| puntos', String(med(g.map(s => s.score))).padStart(4), `(${Math.min(...g.map(s => s.score))}-${Math.max(...g.map(s => s.score))})`,
      '| vidas', (g.reduce((a, s) => a + s.lives, 0) / N).toFixed(1), '| llega al desempate', (100 * g.filter(s => s.t > S.CFG.rush).length / N).toFixed(0) + '%',
      '| fugas TOP/MID/BOT', [0, 1, 2].map(l => (g.reduce((a, s) => a + s.leaks[l], 0) / N).toFixed(1)).join(' '));
  }
  console.log('bugs en pantalla:', density());
}
