(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const CEIL = 40, FLOOR = H - 40;
  const GOAL_DIST = 5200;
  const RUN_SPEED = 240;
  const PLAYER_X = 130;

  let worldX, player, gravDir, obstacles, nextObstacleAt, running, lastFlip;

  function genObstacle(fromX) {
    const side = Math.random() < 0.5 ? 'top' : 'bottom';
    const h = 150 + Math.random() * 70;
    return { x: fromX, side, h, passed: false };
  }

  function reset() {
    worldX = 0;
    player = { y: FLOOR - 14, vy: 0, w: 24, h: 24 };
    gravDir = 1;
    obstacles = [];
    nextObstacleAt = 900;
    let x = nextObstacleAt;
    while (x < GOAL_DIST - 200) {
      obstacles.push(genObstacle(x));
      x += 260 + Math.random() * 90;
    }
    running = true;
    lastFlip = false;
    Engine.hideOverlay(stage);
  }

  function update(dt) {
    if (!running) return;
    worldX += RUN_SPEED * dt;

    const flipNow = keys[' '] || keys['arrowup'] || keys['w'];
    if (flipNow && !lastFlip) gravDir *= -1;
    lastFlip = flipNow;

    player.vy += gravDir * 1500 * dt;
    player.y += player.vy * dt;
    if (player.y < CEIL) { player.y = CEIL; player.vy = 0; }
    if (player.y + player.h > FLOOR) { player.y = FLOOR - player.h; player.vy = 0; }

    const pBox = { x: PLAYER_X, y: player.y, w: player.w, h: player.h };
    for (const o of obstacles) {
      const screenX = o.x - worldX + PLAYER_X;
      if (screenX < -60 || screenX > W + 60) continue;
      const oBox = o.side === 'top'
        ? { x: screenX, y: CEIL, w: 34, h: o.h }
        : { x: screenX, y: FLOOR - o.h, w: 34, h: o.h };
      if (Engine.aabb(pBox, oBox)) {
        running = false;
        Engine.overlay(stage, {
          title: 'CRUSHED',
          subtitle: 'Distance: ' + Math.floor(worldX) + ' / ' + GOAL_DIST,
          onAction: reset
        });
      }
    }

    if (worldX >= GOAL_DIST) {
      running = false;
      Engine.overlay(stage, { title: 'TOWER CLEARED', subtitle: 'Gravity mastered.', onAction: reset });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0716';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#211a38';
    ctx.fillRect(0, 0, W, CEIL);
    ctx.fillRect(0, FLOOR, W, H - FLOOR);

    ctx.fillStyle = gravDir === 1 ? '#5cffe0' : '#ff4fa0';
    obstacles.forEach((o) => {
      const screenX = o.x - worldX + PLAYER_X;
      if (screenX < -60 || screenX > W + 60) return;
      if (o.side === 'top') ctx.fillRect(screenX, CEIL, 34, o.h);
      else ctx.fillRect(screenX, FLOOR - o.h, 34, o.h);
    });

    ctx.fillStyle = '#ffd84c';
    ctx.fillRect(PLAYER_X, player.y, player.w, player.h);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('DIST ' + Math.floor(worldX) + ' / ' + GOAL_DIST + '   GRAVITY: ' + (gravDir === 1 ? 'DOWN' : 'UP'), 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
