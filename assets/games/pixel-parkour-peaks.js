(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const WALL = 30;
  const BAND_H = 90;
  const GOAL_HEIGHT = 2700;
  const startY = H - 80;

  let player, camY, best, running, bands, lastJumpKey;

  function genBands() {
    const n = Math.ceil(GOAL_HEIGHT / BAND_H) + 2;
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(Math.random() < 0.5 ? 'left' : 'right');
    return arr;
  }

  function bandDangerSideAt(y) {
    const idx = Math.max(0, Math.floor((startY - y) / BAND_H));
    return bands[Math.min(idx, bands.length - 1)];
  }

  function reset() {
    bands = genBands();
    player = { x: WALL, y: startY, w: 22, h: 22, vx: 0, vy: 0, side: 'left', clinging: true };
    camY = 0;
    best = 0;
    running = true;
    lastJumpKey = false;
    Engine.hideOverlay(stage);
  }

  function fail() {
    running = false;
    Engine.overlay(stage, {
      title: 'HIT THE SPIKES',
      subtitle: 'Height reached: ' + Math.floor(best) + ' / ' + GOAL_HEIGHT,
      onAction: reset
    });
  }

  function update(dt) {
    if (!running) return;
    const jumpNow = keys[' '] || keys['arrowup'] || keys['w'];

    if (player.clinging) {
      if (jumpNow && !lastJumpKey) {
        const dir = player.side === 'left' ? 1 : -1;
        player.vx = dir * 260;
        player.vy = -470;
        player.clinging = false;
      }
    } else {
      player.vy += 1100 * dt;
    }
    lastJumpKey = jumpNow;

    if (!player.clinging) {
      player.x += player.vx * dt;
      player.y += player.vy * dt;

      if (player.x <= WALL) {
        player.x = WALL;
        const danger = bandDangerSideAt(player.y) === 'left';
        if (danger) { fail(); return; }
        player.clinging = true; player.side = 'left'; player.vx = 0; player.vy = 0;
      } else if (player.x >= W - WALL - player.w) {
        player.x = W - WALL - player.w;
        const danger = bandDangerSideAt(player.y) === 'right';
        if (danger) { fail(); return; }
        player.clinging = true; player.side = 'right'; player.vx = 0; player.vy = 0;
      }
    }

    const climbed = Math.max(0, startY - player.y);
    if (climbed > best) best = climbed;

    const targetCam = player.y - H * 0.55;
    camY += (targetCam - camY) * Math.min(1, dt * 6);
    if (camY > 0) camY = 0;

    if (player.y - camY > H + 80) { fail(); return; }

    if (best >= GOAL_HEIGHT) {
      running = false;
      Engine.overlay(stage, { title: 'PEAK REACHED', subtitle: 'Clean climb to the top.', onAction: reset });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0716';
    ctx.fillRect(0, 0, W, H);

    const topBandIdx = Math.floor((startY - (camY + H)) / BAND_H) - 1;
    const botBandIdx = Math.floor((startY - camY) / BAND_H) + 1;
    for (let i = Math.max(0, topBandIdx); i <= botBandIdx; i++) {
      const bandTopY = startY - (i + 1) * BAND_H;
      const bandBotY = startY - i * BAND_H;
      const sy1 = bandTopY - camY, sy2 = bandBotY - camY;
      const danger = bands[Math.min(i, bands.length - 1)];
      ctx.fillStyle = danger === 'left' ? '#ff4fa0' : '#352a54';
      ctx.fillRect(0, sy1, WALL, sy2 - sy1);
      ctx.fillStyle = danger === 'right' ? '#ff4fa0' : '#352a54';
      ctx.fillRect(W - WALL, sy1, WALL, sy2 - sy1);
    }

    ctx.fillStyle = '#5cffe0';
    ctx.fillRect(player.x, player.y - camY, player.w, player.h);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('HEIGHT ' + Math.floor(best) + ' / ' + GOAL_HEIGHT, 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
