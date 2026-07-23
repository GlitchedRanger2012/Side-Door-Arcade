(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const GROUND_Y = H - 50;
  const GOAL_DIST = 3400;
  const DECAY_TIME = 0.55;

  let player, platforms, camX, running, best;

  function genPlatforms() {
    const list = [{ x: 0, y: GROUND_Y, w: 220, h: 16, decay: -1, active: true }];
    let x = 220;
    while (x < GOAL_DIST + 300) {
      const w = 70 + Math.random() * 60;
      const y = GROUND_Y - (Math.random() < 0.3 ? 60 + Math.random() * 40 : 0);
      list.push({ x, y, w, h: 16, decay: -1, active: true });
      x += w + 60 + Math.random() * 60;
    }
    list.push({ x: GOAL_DIST + 260, y: GROUND_Y, w: 260, h: 16, decay: -1, active: true, goal: true });
    return list;
  }

  function reset() {
    platforms = genPlatforms();
    player = { x: 20, y: GROUND_Y - 24, w: 22, h: 24, vx: 0, vy: 0, onGround: false, standingOn: null };
    camX = 0;
    running = true;
    best = 0;
    Engine.hideOverlay(stage);
  }

  function update(dt) {
    if (!running) return;
    const speed = 200;
    if (keys['arrowleft'] || keys['a']) player.vx = -speed;
    else if (keys['arrowright'] || keys['d']) player.vx = speed;
    else player.vx = 0;

    if ((keys['arrowup'] || keys['w'] || keys[' ']) && player.onGround) {
      player.vy = -430;
      player.onGround = false;
      player.standingOn = null;
    }

    player.vy += 1000 * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.x = Math.max(0, player.x);
    best = Math.max(best, player.x);

    player.onGround = false;
    if (player.vy >= 0) {
      for (const p of platforms) {
        if (!p.active) continue;
        const prevBottom = player.y + player.h - player.vy * dt;
        if (
          player.x + player.w > p.x && player.x < p.x + p.w &&
          prevBottom <= p.y && player.y + player.h >= p.y
        ) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.onGround = true;
          if (player.standingOn !== p && p.decay < 0 && !p.goal) {
            p.decay = DECAY_TIME;
          }
          player.standingOn = p;
        }
      }
    }

    for (const p of platforms) {
      if (p.decay > 0) {
        p.decay -= dt;
        if (p.decay <= 0) { p.active = false; p.decay = -2; }
      }
    }

    camX += (player.x - W * 0.35 - camX) * Math.min(1, dt * 6);
    if (camX < 0) camX = 0;

    if (player.y > H + 60) {
      running = false;
      Engine.overlay(stage, {
        title: 'INTO THE LAVA',
        subtitle: 'Distance: ' + Math.floor(best) + ' / ' + GOAL_DIST,
        onAction: reset
      });
    }
    if (best >= GOAL_DIST) {
      running = false;
      Engine.overlay(stage, { title: 'SPRINT COMPLETE', subtitle: 'You outran the melt.', onAction: reset });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#1a1030');
    grd.addColorStop(1, '#2a0a12');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ff4fa0';
    ctx.fillRect(0, H - 14, W, 14);

    for (const p of platforms) {
      if (!p.active) continue;
      const sx = p.x - camX;
      if (sx + p.w < -20 || sx > W + 20) continue;
      let alpha = 1;
      if (p.decay > 0) alpha = Math.max(0.25, p.decay / DECAY_TIME);
      ctx.fillStyle = p.goal ? '#ffd84c' : `rgba(92,255,224,${alpha})`;
      ctx.fillRect(sx, p.y, p.w, p.h);
    }

    ctx.fillStyle = '#ede7fb';
    ctx.fillRect(player.x - camX, player.y, player.w, player.h);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('DIST ' + Math.floor(best) + ' / ' + GOAL_DIST, 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
