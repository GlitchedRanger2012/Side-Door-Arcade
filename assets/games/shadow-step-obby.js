(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const COLS = 9, ROWS = 6;
  const CELL = Math.min(W / COLS, H / ROWS);
  const GRID_W = CELL * COLS, GRID_H = CELL * ROWS;
  const OFFX = (W - GRID_W) / 2, OFFY = (H - GRID_H) / 2;
  const CYCLE = 7, SAFE_WIDTH = 3, WAVE_SPEED = 2.1;

  let col, row, t, running, lastKeys;

  function safeAt(c, r, time) {
    const phase = (c + r - time * WAVE_SPEED) % CYCLE;
    const p = ((phase % CYCLE) + CYCLE) % CYCLE;
    return p < SAFE_WIDTH;
  }

  function reset() {
    col = 0; row = ROWS - 1;
    t = 0;
    running = true;
    lastKeys = { up: false, down: false, left: false, right: false };
    Engine.hideOverlay(stage);
  }

  function fail() {
    running = false;
    Engine.overlay(stage, { title: 'STEPPED INTO THE LIGHT', subtitle: 'The tile gave out beneath you.', onAction: reset });
  }

  function update(dt) {
    if (!running) return;
    t += dt;

    const up = keys['arrowup'] || keys['w'];
    const down = keys['arrowdown'] || keys['s'];
    const left = keys['arrowleft'] || keys['a'];
    const right = keys['arrowright'] || keys['d'];

    if (up && !lastKeys.up) row = Engine.clamp(row - 1, 0, ROWS - 1);
    else if (down && !lastKeys.down) row = Engine.clamp(row + 1, 0, ROWS - 1);
    else if (left && !lastKeys.left) col = Engine.clamp(col - 1, 0, COLS - 1);
    else if (right && !lastKeys.right) col = Engine.clamp(col + 1, 0, COLS - 1);
    lastKeys = { up, down, left, right };

    if (!safeAt(col, row, t)) { fail(); return; }

    if (col === COLS - 1 && row === 0) {
      running = false;
      Engine.overlay(stage, { title: 'CROSSED THE GRID', subtitle: 'You stayed in the shadow the whole way.', onAction: reset });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0716';
    ctx.fillRect(0, 0, W, H);

    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const safe = safeAt(c, r, t);
        const isGoal = c === COLS - 1 && r === 0;
        ctx.fillStyle = isGoal ? 'rgba(255,216,76,0.35)' : (safe ? 'rgba(92,255,224,0.32)' : '#171227');
        ctx.fillRect(OFFX + c * CELL + 2, OFFY + r * CELL + 2, CELL - 4, CELL - 4);
      }
    }

    ctx.fillStyle = '#ff4fa0';
    ctx.fillRect(OFFX + col * CELL + 8, OFFY + row * CELL + 8, CELL - 16, CELL - 16);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('REACH THE GOLD TILE — STAY IN THE CYAN', 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
