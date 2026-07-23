(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const GOAL_HEIGHT = 3600;

  let player, platforms, camY, best, running;

  function genPlatforms() {
    const list = [{ x: W / 2 - 70, y: H - 40, w: 140, h: 16 }];
    let y = H - 40;
    while (y > -GOAL_HEIGHT) {
      y -= 62 + Math.random() * 46;
      const w = 80 + Math.random() * 60;
      const x = 20 + Math.random() * (W - 40 - w);
      list.push({ x, y, w, h: 14 });
    }
    return list;
  }

  function reset() {
    platforms = genPlatforms();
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

    const climbed = Math.max(0, (H - 70) - player.y);
    if (climbed > best) best = climbed;

    const targetCam = player.y - H * 0.55;
    camY += (targetCam - camY) * Math.min(1, dt * 6);
    if (camY > 0) camY = 0;

    if (player.y - camY > H + 80) {
      running = false;
      Engine.overlay(stage, {
        title: 'FELL OFF',
        subtitle: 'Height reached: ' + Math.floor(best) + ' / ' + GOAL_HEIGHT,
        onAction: reset
      });
    }
    if (best >= GOAL_HEIGHT) {
      running = false;
      Engine.overlay(stage, {
        title: 'SUMMIT REACHED',
        subtitle: 'You cleared the tower.',
        onAction: reset
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#1a1030');
    grd.addColorStop(1, '#0a0716');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#5cffe0';
    for (const p of platforms) {
      const sy = p.y - camY;
      if (sy < -20 || sy > H + 20) continue;
      ctx.fillRect(p.x, sy, p.w, p.h);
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
