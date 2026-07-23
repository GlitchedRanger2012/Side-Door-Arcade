(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const SURVIVE_TARGET = 35;
  const laneCount = 4;
  const laneW = W / laneCount;
  const laneX = (i) => laneW * i + laneW / 2;

  let lane, obstacles, t, spawnTimer, speed, running, lastKeyState, px;

  function reset() {
    lane = 1;
    px = laneX(lane);
    obstacles = [];
    t = 0;
    spawnTimer = 0;
    speed = 260;
    running = true;
    lastKeyState = { left: false, right: false };
    Engine.hideOverlay(stage);
  }

  function update(dt) {
    if (!running) return;
    t += dt;
    speed = 260 + t * 10;

    const leftNow = keys['arrowleft'] || keys['a'];
    const rightNow = keys['arrowright'] || keys['d'];
    if (leftNow && !lastKeyState.left) lane = Engine.clamp(lane - 1, 0, laneCount - 1);
    if (rightNow && !lastKeyState.right) lane = Engine.clamp(lane + 1, 0, laneCount - 1);
    lastKeyState.left = leftNow; lastKeyState.right = rightNow;

    px += (laneX(lane) - px) * Math.min(1, dt * 12);

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = Math.max(0.4, 0.85 - t * 0.012);
      const l = Math.floor(Math.random() * laneCount);
      obstacles.push({ y: -30, lane: l, w: laneW * 0.6, h: 22 });
    }

    for (const o of obstacles) o.y += speed * dt;
    obstacles = obstacles.filter((o) => o.y < H + 30);

    const pBox = { x: px - 16, y: H - 60, w: 32, h: 26 };
    for (const o of obstacles) {
      const oBox = { x: laneX(o.lane) - o.w / 2, y: o.y, w: o.w, h: o.h };
      if (Engine.aabb(pBox, oBox)) {
        running = false;
        Engine.overlay(stage, {
          title: 'WIPED OUT',
          subtitle: 'Distance survived: ' + t.toFixed(1) + 's / ' + SURVIVE_TARGET + 's',
          onAction: reset
        });
      }
    }

    if (t >= SURVIVE_TARGET) {
      running = false;
      Engine.overlay(stage, { title: 'TUNNEL CLEARED', subtitle: 'You outran the drift.', onAction: reset });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0716';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#211a38';
    for (let i = 1; i < laneCount; i++) {
      ctx.beginPath();
      ctx.moveTo(laneW * i, 0);
      ctx.lineTo(laneW * i, H);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffd84c';
    obstacles.forEach((o) => {
      ctx.fillRect(laneX(o.lane) - o.w / 2, o.y, o.w, o.h);
    });

    ctx.fillStyle = '#5cffe0';
    ctx.fillRect(px - 16, H - 60, 32, 26);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('TIME ' + t.toFixed(1) + ' / ' + SURVIVE_TARGET, 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
