// Fan out crowded bugs on the canvas only. Keep the leading bug at its real x.
function formation(bugs, tileWidth, laneHeight) {
  const groups = [];
  for (const b of [...bugs].sort((a, b) => a.lane - b.lane || a.x - b.x || a.id - b.id)) {
    const group = groups.at(-1);
    const prev = group?.at(-1);
    if (prev?.lane === b.lane && (b.x - prev.x) * tileWidth < 68) group.push(b);
    else groups.push([b]);
  }
  return groups.flatMap(group => {
    const first = group[0];
    const size = { tank: 1.06, fast: 0.79, normal: 0.88 }[first.type];
    const rows = Math.min(3, group.length);
    const cols = Math.ceil(group.length / rows);
    // 76 pixels between the spawn point and the labels. Leave room for
    // the wings of the last bug, even when wind pins the whole group here.
    const fitWidth = 76 / ((cols - 1) * 74 + 42);
    const scale = Math.min(size, (laneHeight - 8) / (rows * 66), fitWidth);
    const centers = [];
    return group.map((bug, i) => {
      const offset = (i % rows - (rows - 1) / 2) * scale * 66;
      const x = Math.max(bug.x * tileWidth, (centers[i - rows] ?? -Infinity) + 74 * scale);
      centers.push(x);
      return { bug, x, offset, scale };
    });
  });
}
if (typeof module !== 'undefined') module.exports = formation;
