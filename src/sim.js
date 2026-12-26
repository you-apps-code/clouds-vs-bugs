// Reglas del juego, sin pantalla. Mismo seed + mismas jugadas = misma partida.
(function (root) {
  const LANES = 3, COLS = 6, STEP = 1 / 30;
  const CFG = {
    lives: 5, cooldown: 1.8, maxLevel: 3, lastSpawn: 66, finalWave: 57, midWave: [30, 36], midGap: 1.4,
    cloud: {
      ray:  { hp: 4, every: 1.0, dmg: [1, 2.4, 4.2] },
      snow: { hp: 6, slow: [0.5, 0.35, 0.22], reach: 2.2 },
      wind: { hp: 4, every: 3.5, push: [0.9, 1.4, 2.0], reach: 2.6 },
    },
    bug: {
      normal: { hp: 4,  speed: 0.42, pts: 10 },
      fast:   { hp: 3,  speed: 0.7, pts: 15 },
      tank:   { hp: 15, speed: 0.27, pts: 40 },
    },
    lanes: [{ name: 'TOP', bug: 'tank' }, { name: 'MID', bug: 'fast' }, { name: 'BOT', bug: 'normal', pair: true }],
    laneMix: [0.38, 0.34, 0.28],    // con qué frecuencia ataca cada carril
    chew: 1.6, lifeBonus: 100,
    gap: [3.4, 1.3], finalGap: 0.6, // segundos entre bugs: inicio, final y última oleada
    finalHp: 3.0,                   // vida extra en la última oleada
    grow: 0.9,                      // vida extra de los bugs al final de la partida
    rush: 115,                      // desempate: desde aquí nada los frena y corren el doble (se avisa en pantalla)
  };

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Cada carril tiene su carácter: TOP, pocos y duros; MID, rápidos; BOT, de dos en dos.
  // Todas las oleadas se deciden al empezar: no dependen de cómo se juegue.
  function buildSpawns(r) {
    const out = [], intro = [0, 2, 1];              // se presenta un carril cada vez
    let t = 1.5, prev = -1, run = 0;
    while (t < CFG.lastSpawn) {
      const p = t / CFG.lastSpawn, final = t >= CFG.finalWave, mid = t >= CFG.midWave[0] && t < CFG.midWave[1];
      let lane;
      if (intro.length) lane = intro.shift();
      else {
        const k = r();
        lane = k < CFG.laneMix[0] ? 0 : k < CFG.laneMix[0] + CFG.laneMix[1] ? 1 : 2;
        if (lane === prev && run >= 1) lane = (lane + 1 + Math.floor(r() * 2)) % LANES;
      }
      run = lane === prev ? run + 1 : 0;
      prev = lane;
      const type = CFG.lanes[lane].bug;
      out.push({ t, lane, type });
      if (CFG.lanes[lane].pair) out.push({ t: t + 0.7, lane, type });
      const gap = final ? CFG.finalGap : mid ? CFG.midGap : CFG.gap[0] + (CFG.gap[1] - CFG.gap[0]) * p;
      t += gap * (0.8 + 0.4 * r());
    }
    return out.sort((a, b) => a.t - b.t);
  }

  function create(seed) {
    const r = rng(seed), spawns = buildSpawns(r), deal = rng(seed ^ 0x9e3779b9);
    const s = {
      t: 0, lives: CFG.lives, score: 0, kills: 0, over: false, won: false, cd: 0, placed: 0,
      grid: Array.from({ length: LANES }, () => Array(COLS).fill(null)),
      leaks: [0, 0, 0], bugs: [], spawns, si: 0, total: spawns.length, events: [], bag: [], nextId: 1,
    };
    s.draw = () => {
      if (!s.bag.length) {
        s.bag = ['ray', 'ray', 'ray', 'snow', 'wind'];
        for (let i = s.bag.length - 1; i > 0; i--) {
          const j = Math.floor(deal() * (i + 1));
          [s.bag[i], s.bag[j]] = [s.bag[j], s.bag[i]];
        }
      }
      return s.bag.pop();
    };
    s.hand = 'ray'; s.next = s.draw();
    return s;
  }

  // 'new' | 'merge' | 'swap' | null (no se puede)
  function canPlace(s, lane, col) {
    if (s.over || s.cd > 0 || lane < 0 || lane >= LANES || col < 0 || col >= COLS) return null;
    const c = s.grid[lane][col];
    if (!c) return 'new';
    if (c.type === s.hand) return c.level < CFG.maxLevel ? 'merge' : null;
    return 'swap';
  }

  function place(s, lane, col) {
    const how = canPlace(s, lane, col);
    if (!how) return null;
    const level = how === 'merge' ? s.grid[lane][col].level + 1 : 1;
    const hp = CFG.cloud[s.hand].hp * level;
    s.grid[lane][col] = { type: s.hand, level, hp, max: hp, timer: 0.4 };
    s.hand = s.next; s.next = s.draw(); s.cd = CFG.cooldown; s.placed++;
    s.events.push({ k: how, lane, col });
    return how;
  }

  function step(s) {
    if (s.over) return;
    const dt = STEP;
    s.t += dt;
    s.cd = Math.max(0, s.cd - dt);
    while (s.si < s.spawns.length && s.spawns[s.si].t <= s.t) {
      const w = s.spawns[s.si++], b = CFG.bug[w.type];
      const hp = b.hp * (1 + CFG.grow * w.t / CFG.lastSpawn) * (w.t >= CFG.finalWave ? CFG.finalHp : 1);
      s.bugs.push({ id: s.nextId++, lane: w.lane, type: w.type, x: COLS + 0.5, hp, max: hp, hit: 0 });
    }
    for (let l = 0; l < LANES; l++) for (let c = 0; c < COLS; c++) {
      const k = s.grid[l][c];
      if (!k || k.type === 'snow') continue;
      k.timer -= dt;
      if (k.timer > 0) continue;
      const cfg = CFG.cloud[k.type], cx = c + 0.5;
      const ahead = s.bugs.filter(b => b.lane === l && b.hp > 0 && b.x > cx - 0.4 && b.x < COLS + 0.3);
      if (k.type === 'ray') {
        if (!ahead.length) continue;
        const b = ahead.reduce((m, q) => (q.x < m.x ? q : m));
        b.hp -= cfg.dmg[k.level - 1]; b.hit = 0.12; k.timer = cfg.every;
        s.events.push({ k: 'zap', lane: l, col: c, x: b.x, level: k.level });
      } else {
        const near = ahead.filter(b => b.x < cx + cfg.reach);
        if (!near.length || s.t > CFG.rush) continue;
        near.forEach(b => { b.x = Math.min(COLS + 0.3, b.x + cfg.push[k.level - 1]); });
        k.timer = cfg.every;
        s.events.push({ k: 'gust', lane: l, col: c });
      }
    }
    for (const b of s.bugs) {
      b.hit = Math.max(0, b.hit - dt);
      if (b.hp <= 0) continue;
      let f = 1;
      const rush = s.t > CFG.rush;
      s.grid[b.lane].forEach((k, c) => {
        if (!rush && k && k.type === 'snow' && b.x > c && b.x < c + 0.5 + CFG.cloud.snow.reach)
          f = Math.min(f, CFG.cloud.snow.slow[k.level - 1]);
      });
      b.slow = f < 1;
      const front = b.x - 0.3, tile = Math.floor(front);
      const k = tile >= 0 && tile < COLS ? s.grid[b.lane][tile] : null;
      b.eating = !!k && front < tile + 0.9;
      if (b.eating) {
        k.hp -= CFG.chew * f * dt;
        if (k.hp <= 0) { s.grid[b.lane][tile] = null; s.events.push({ k: 'eaten', lane: b.lane, col: tile }); }
      } else b.x -= CFG.bug[b.type].speed * (rush ? 2 : f) * dt;
      if (b.x <= 0) {
        b.gone = true; s.lives--;
        s.leaks[b.lane]++;
        s.events.push({ k: 'leak', lane: b.lane });
      }
    }
    s.bugs = s.bugs.filter(b => {
      if (b.gone) return false;
      if (b.hp > 0) return true;
      // Cuanto más lejos del servidor cae, más vale: de x1 a x3, con el premio gordo al fondo.
      const pts = Math.round(CFG.bug[b.type].pts * (1 + 2 * Math.min(1, b.x / COLS) ** 2));
      s.kills++; s.score += pts;
      s.events.push({ k: 'pop', lane: b.lane, x: b.x, pts });
      return false;
    });
    if (s.lives <= 0) { s.lives = 0; s.over = true; }
    else if (s.si >= s.spawns.length && !s.bugs.length) {
      s.over = s.won = true; s.score += s.lives * CFG.lifeBonus;
    }
  }

  const api = { LANES, COLS, STEP, CFG, rng, create, canPlace, place, step };
  if (typeof module !== 'undefined') module.exports = api; else root.Sim = api;
})(this);
