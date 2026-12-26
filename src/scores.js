// One game station writes the scores. The spectator window only reads them.
const Scores = (() => {
  // Bump the version when rule changes make scores incomparable.
  const key = seed => `nubes-bugs-v4-${seed}`;
  const initials = value => String(value ?? '').replace(/[^a-z]/gi, '').toUpperCase().slice(0, 3);
  const top = rows => [...rows].sort((a, b) => b.score - a.score).slice(0, 10);

  function decode(values) {
    if (!Array.isArray(values)) return [];
    // Earlier versions stored bare scores in chronological order.
    return values.flatMap(item => {
      const score = typeof item === 'number' ? item : item?.score;
      return Number.isSafeInteger(score) && score >= 0 ? [{ score, name: initials(item?.name) }] : [];
    });
  }

  function read(value) {
    try { return decode(JSON.parse(value)); }
    catch { return []; }
  }

  function load(key) {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) return read(saved);
      // Import daily lists in play order until the first all-time save.
      const days = [];
      for (let i = 0; i < localStorage.length; i++) {
        const name = localStorage.key(i);
        if (name?.startsWith(key + '-') && /^\d{4}-\d{1,2}-\d{1,2}$/.test(name.slice(key.length + 1))) days.push(name);
      }
      days.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
      return retain(days.flatMap(day => read(localStorage.getItem(day))));
    } catch { return []; }
  }

  function save(key, rows) {
    try { localStorage.setItem(key, JSON.stringify(rows)); }
    catch { /* The game and its popup still share the in-memory scores. */ }
  }

  function retain(rows) {
    // Preserve all-time leaders even after they leave the recent history.
    const leaders = new Set(top(rows));
    return rows.filter((row, i) => i >= rows.length - 50 || leaders.has(row));
  }

  function append(rows, score) {
    return retain([...rows, { score, name: '' }]);
  }

  return { key, initials, top, decode, load, save, append };
})();
if (typeof module !== 'undefined') module.exports = Scores;
