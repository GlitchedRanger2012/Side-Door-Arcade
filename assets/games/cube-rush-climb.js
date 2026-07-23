(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const GOAL_HEIGHT = 3200;

  let player, platforms, obstacles, camY, best, running;

  function genLevel() {
    const plats = [{ x: W / 2 - 70, y: H - 40, w: 140, h: 16 }];
    const obs = [];
    let y = H - 40;
    while (y > -GOAL_HEIGHT) {
      y -= 66 + Math.random() * 44;
      const w = 90 + Math.random() * 60;
      const x = 20 + Math.random() * (W - 40 - w);
      plats.push({ x, y, w, h: 14 });
      if (Math.random() < 0.32) {
        const range = 60 + Math.random() * 70;
        const cx = Math.min(W - 40, x + w / 2 + (Math.random() < 0.5 ? -1 : 1) * 20);
        obs.push({
          x: cx, y: y - 26, w: 18, h: 18,
          minX: Math.max(10, cx - range), maxX: Math.min(W - 30, cx + range),
          vx: 70 + Math.random() * 50
        });
      }
    }
    return { plats, obs };
  }

  function reset() {
    const lvl = genLevel();
    platforms = lvl.plats;
    obstacles = lvl.obs;
    player = { x: W / 2 - 12, y: H - 70, w: 24, h: 24, vx: 0, vy: 0, onGround: false };
    camY = 0;
    best = 0;
    running = true;
    Engine.hideOverlay(stage);
  }

  function update(dt) {
    if (!running) return;
    const speed = 220;
    if (keys['arrowleft'] || keys['a']) player.vx = -speed;
    else if (keys['arrowright'] || keys['d']) player.vx = speed;
    else player.vx = 0;

    if ((keys['arrowup'] || keys['w'] || keys[' ']) && player.onGround) {
      player.vy = -430;
      player.onGround = false;
    }

    player.vy += 980 * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.x = Engine.clamp(player.x, 0, W - player.w);

    player.onGround = false;
    if (player.vy > 0) {
      for (const p of platforms) {
        const prevBottom = player.y + player.h - player.vy * dt;
        if (
          player.x + player.w > p.x && player.x < p.x + p.w &&
          prevBottom <= p.y && player.y + player.h >= p.y
        ) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.onGround = true;
        }
      }
    }

    for (const o of obstacles) {
      o.x += o.vx * dt;
      if (o.x < o.minX || o.x > o.maxX) { o.vx *= -1; o.x = Engine.clamp(o.x, o.minX, o.maxX); }
    }

    const pBox = { x: player.x, y: player.y, w: player.w, h: player.h };
    for (const o of obstacles) {
      const oBox = { x: o.x, y: o.y, w: o.w, h: o.h };
      if (Engine.aabb(pBox, oBox)) {
        running = false;
        Engine.overlay(stage, {
          title: 'CRUSHED BY A CUBE',
          subtitle: 'Height reached: ' + Math.floor(best) + ' / ' + GOAL_HEIGHT,
          onAction: reset
        });
        return;
      }
    }

    const climbed = Math.max(0, (H - 70) - player.y);
    if (climbed > best) best = climbed;

    const targetCam = player.y - H * 0.55;
    camY += (targetCam - camY) * Math.min(1, dt * 6);
    if (camY > 0) camY = 0;

    if (player.y - camY > H + 80) {
      running = false;
      Engine.overlay(stage, {
        title: 'FELL BEHIND',
        subtitle: 'Height reached: ' + Math.floor(best) + ' / ' + GOAL_HEIGHT,
        onAction: reset
      });
    }
    if (best >= GOAL_HEIGHT) {
      running = false;
      Engine.overlay(stage, { title: 'TOP OF THE STACK', subtitle: 'No cube caught you.', onAction: reset });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0716';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#5cffe0';
    for (const p of platforms) {
      const sy = p.y - camY;
      if (sy < -20 || sy > H + 20) continue;
      ctx.fillRect(p.x, sy, p.w, p.h);
    }

    ctx.fillStyle = '#ffd84c';
    for (const o of obstacles) {
      const sy = o.y - camY;
      if (sy < -20 || sy > H + 20) continue;
      ctx.fillRect(o.x, sy, o.w, o.h);
    }

    ctx.fillStyle = '#ff4fa0';
    ctx.fillRect(player.x, player.y - camY, player.w, player.h);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('HEIGHT ' + Math.floor(best) + ' / ' + GOAL_HEIGHT, 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
