(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const GROUND_Y = H - 60;
  const CELL_W = 40;
  const WARNING_TIME = 1.1;
  const GOAL_DIST = 3200;
  const PLAYER_SCREEN_X = 90;

  let dist, speed, player, cells, nextSpawnX, lastWasGlitch, running;

  function spawnCell() {
    let glitch = !lastWasGlitch && Math.random() < 0.3;
    cells.push({ x: nextSpawnX, w: CELL_W, glitch, timer: glitch ? WARNING_TIME : null, gone: false });
    lastWasGlitch = glitch;
    nextSpawnX += CELL_W;
  }

  function reset() {
    dist = 0;
    speed = 230;
    player = { y: GROUND_Y - 24, w: 22, h: 24, vy: 0, onGround: true };
    cells = [];
    nextSpawnX = 0;
    lastWasGlitch = false;
    while (nextSpawnX < W + 200) spawnCell();
    running = true;
    Engine.hideOverlay(stage);
  }

  function solidCellAt(worldX) {
    for (const c of cells) {
      if (!c.gone && worldX >= c.x && worldX < c.x + c.w) return c;
    }
    return null;
  }

  function update(dt) {
    if (!running) return;
    speed = 230 + dist * 0.02;
    dist += speed * dt;

    while (nextSpawnX < dist + W + 200) spawnCell();
    cells = cells.filter((c) => c.x + c.w > dist - 60);

    for (const c of cells) {
      if (c.glitch && !c.gone && c.timer !== null) {
        c.timer -= dt;
        if (c.timer <= 0) c.gone = true;
      }
    }

    if ((keys['arrowup'] || keys[' '] || keys['w']) && player.onGround) {
      player.vy = -440;
      player.onGround = false;
    }
    player.vy += 1150 * dt;
    player.y += player.vy * dt;

    const worldXUnderPlayer = dist + PLAYER_SCREEN_X;
    const cell = solidCellAt(worldXUnderPlayer);
    if (player.vy >= 0 && cell && player.y + player.h >= GROUND_Y) {
      player.y = GROUND_Y - player.h;
      player.vy = 0;
      player.onGround = true;
    } else {
      player.onGround = false;
    }

    if (player.y > H + 60) {
      running = false;
      Engine.overlay(stage, {
        title: 'FELL THROUGH THE GRID',
        subtitle: 'Distance: ' + Math.floor(dist) + ' / ' + GOAL_DIST,
        onAction: reset
      });
    }
    if (dist >= GOAL_DIST) {
      running = false;
      Engine.overlay(stage, { title: 'GRID STABILIZED', subtitle: 'You outran the glitch.', onAction: reset });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0716';
    ctx.fillRect(0, 0, W, H);

    for (const c of cells) {
      const sx = c.x - dist;
      if (sx + c.w < -10 || sx > W + 10) continue;
      if (c.gone) continue;
      let color = '#211a38';
      if (c.glitch) {
        const flash = c.timer !== null && c.timer < 0.5 && Math.floor(c.timer * 12) % 2 === 0;
        color = flash ? '#ff4fa0' : '#5cffe0';
      }
      ctx.fillStyle = color;
      ctx.fillRect(sx, GROUND_Y, c.w - 2, H - GROUND_Y);
    }

    ctx.fillStyle = '#ede7fb';
    ctx.fillRect(PLAYER_SCREEN_X, player.y, player.w, player.h);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('DIST ' + Math.floor(dist) + ' / ' + GOAL_DIST, 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
