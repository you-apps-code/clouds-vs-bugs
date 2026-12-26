// The same page runs in two windows, including when opened from disk.
// Storage events keep independent tabs up to date. Direct messages also
// work when file URLs do not share storage or storage has been disabled.
const gameLabel = cv.getAttribute('aria-label');
const spectator = q.has('board');
const result = document.getElementById('result');
const nameInput = document.getElementById('initials');
const saveButton = document.getElementById('save');
const IDLE_MS = 20000;
const scoreKey = Scores.key(seed);
let scores = Scores.load(scoreKey);
let boardWindow, boardPort, currentRun, deadline = 0, lastCount = -1;

function openBoard() {
  if (boardWindow && !boardWindow.closed) { boardWindow.focus(); return; }
  boardPort?.close();
  boardPort = null;
  const url = new URL(location.href);
  url.searchParams.set('board', '1');
  boardWindow = window.open(url.href, '_blank', 'popup,width=1120,height=700');
}

function publish() {
  if (boardPort && !boardWindow.closed) boardPort.postMessage({ key: scoreKey, rows: scores });
}

function listenForScores() {
  const fromDisk = location.protocol === 'file:';
  if (!spectator) {
    addEventListener('message', event => {
      if (!boardWindow || event.source !== boardWindow || event.data !== 'board-ready' || !event.ports[0]) return;
      if (event.origin !== location.origin && !(fromDisk && event.origin === 'null')) return;
      boardPort?.close();
      boardPort = event.ports[0];
      publish();
    });
    return;
  }
  document.title = 'Leaderboard · Clouds vs Bugs';
  if (window.opener) {
    // File origins can be opaque. Only the handshake uses a wildcard, never the scores.
    const channel = new MessageChannel();
    channel.port1.onmessage = event => {
      if (event.data.key !== scoreKey) return;
      scores = Scores.decode(event.data.rows);
      draw();
    };
    window.opener.postMessage('board-ready', fromDisk ? '*' : location.origin, [channel.port2]);
  }
  addEventListener('storage', event => {
    if (event.key !== scoreKey && event.key !== null) return;
    scores = Scores.load(scoreKey);
    draw();
  });
  addEventListener('resize', draw);
}

function resetTimer() { deadline = Date.now() + IDLE_MS; }
function updateTimer() {
  const remaining = Math.ceil((deadline - Date.now()) / 1000);
  if (remaining <= 0) return home();
  if (lastCount !== remaining) {
    document.getElementById('count').textContent = remaining;
    lastCount = remaining;
  }
}

function closeResult() {
  result.hidden = true;
  nameInput.blur();
  nameInput.value = '';
  currentRun = null;
}

function home() {
  closeResult();
  if (mode === 'leaders') {
    cv.setAttribute('aria-label', gameLabel);
    cv.style.cursor = 'pointer';
  }
  mode = 'title';
  hover = null;
  fx = [];
  positions = [];
}

function showResult() {
  const previousBest = Scores.top(scores)[0]?.score;
  scores = Scores.append(scores, s.score);
  currentRun = scores.at(-1);
  Scores.save(scoreKey, scores);
  publish();

  document.getElementById('outcome').textContent = s.won ? 'Cloud9 saves the server!' : 'Server down!';
  document.getElementById('outcome').style.color = s.won ? COL.wind : '#ff9db2';
  document.getElementById('points').textContent = s.score;
  document.getElementById('best').textContent = s.score > previousBest ? 'New high score!' :
    "All-time best · " + Scores.top(scores)[0].score;
  document.getElementById('stats').textContent = Math.floor(s.t) + ' seconds  ·  ' + s.kills + ' of ' + s.total + ' bugs' +
    (s.won ? '  ·  ' + s.lives + (s.lives === 1 ? ' life' : ' lives') + ' (+' + s.lives * CFG.lifeBonus + ')' : '');
  document.getElementById('recent').textContent = 'Recent scores · ' + scores.slice(-6).map(row => row.score).join('  ·  ');
  nameInput.disabled = false;
  nameInput.value = '';
  saveButton.disabled = true;
  saveButton.textContent = 'Save';
  result.hidden = false;
  resetTimer();
  updateTimer();
}

nameInput.addEventListener('input', () => {
  nameInput.value = Scores.initials(nameInput.value);
  saveButton.disabled = !nameInput.value;
  resetTimer();
});
nameInput.addEventListener('focus', resetTimer);
result.addEventListener('submit', event => {
  event.preventDefault();
  const name = Scores.initials(nameInput.value);
  if (!currentRun || currentRun.name || !name) return;
  currentRun.name = name;
  Scores.save(scoreKey, scores);
  publish();
  nameInput.disabled = saveButton.disabled = true;
  saveButton.textContent = 'Saved';
  resetTimer();
});
document.getElementById('replay').addEventListener('click', () => {
  if (mode === 'end' && clock - endAt > 0.8) start();
});

function leaderboard() {
  const tall = portrait(), leaders = Scores.top(scores), latest = scores.at(-1);
  const title = "All-time top 10";
  const label = row => row.name || 'Guest';
  cv.style.cursor = 'default';
  cv.setAttribute('aria-label', title + '. ' + leaders.map(row => label(row) + ' ' + row.score).join(', '));
  g.save();
  if (tall) g.translate(312, -249);
  logo(216, 138, tall ? 0.48 : 0.64);
  if (!tall) {
    cloud('snow', 100, 301, 1.07, 1, 1, -0.18);
    cloud('wind', 330, 302, 1.07, 1, 1, 0.18);
    cloud('ray', 216, 276, 1.65);
  }
  const y = tall ? 252 : 384;
  box(50, y - 28, 332, tall || !spectator ? 88 : 135, 20, '#152765', INK, 5);
  text('LAST RUN', 216, y, 19, ICE);
  if (latest) {
    text(label(latest), 76, y + 34, 28, '#fff', 'left', 950);
    text(latest.score, 355, y + 34, 34, GOLD, 'right', 950);
  } else text('Waiting for the first score', 216, y + 34, 20);
  if (spectator && !tall) text('Play at the game station', 216, y + 80, 19, '#caeaff');
  g.restore();

  g.save();
  g.translate(tall ? 230 : 426, tall ? 84 : 20);
  box(0, 0, 598, 556, 28, '#112254', INK, 6);
  box(3, 3, 592, 550, 26, gradient(0, 550, '#244593', '#12245a'), '#78cbff', 3);
  text(title.toUpperCase(), 299, 44, 37, '#fff', 'center', 1000, 6);
  for (const [i, row] of leaders.entries()) {
    const y = 104 + i * 47, first = i === 0;
    box(21, y - 21, 556, 42, 10, first ? GOLD : i % 2 ? '#0e215b' : '#203e87');
    text(i + 1, 57, y, 23, first ? INK : ICE);
    text(label(row), 108, y, 26, first ? INK : '#fff', 'left', 950);
    if (row === latest) text('LATEST', 314, y, 15, first ? INK : COL.wind);
    text(row.score, 553, y, 29, first ? INK : '#fff', 'right', 950);
  }
  if (!leaders.length) {
    cloud('ray', 299, 242, 2.45);
    text('Be the first on the board!', 299, 369, 31);
    text('Defend the server to earn points.', 299, 417, 23, ICE);
  }
  g.restore();
}
