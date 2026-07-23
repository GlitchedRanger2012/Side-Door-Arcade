(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const GROUND_Y = H - 50;
  const GOAL_DIST = 3000;

  let player, platforms, camX, running, best;

  function genPlatforms() {
    const list = [{ x: 0, y: GROUND_Y, w: 220, h: 16 }];
    let x = 220;
    while (x < GOAL_DIST + 300) {
      const w = 60 + Math.random() * 50;
      const y = GROUND_Y - (Math.random() < 0.35 ? 40 + Math.random() * 40 : 0);
      list.push({ x, y, w, h: 16 });
      x += w + 55 + Math.random() * 55;
    }
    list.push({ x: GOAL_DIST + 260, y: GROUND_Y, w: 260, h: 16, goal: true });
    return list;
  }

  function reset() {
    platforms = genPlatforms();
    player = { x: 20, y: GROUND_Y - 24, w: 22, h: 24, vx: 0, vy: 0, onGround: false };
    camX = 0;
    running = true;
    best = 0;
    Engine.hideOverlay(stage);
  }

  function update(dt) {
    if (!running) return;
    const accel = 620;
    const maxSpeed = 210;
    const friction = 0.985;

    if (keys['arrowleft'] || keys['a']) player.vx -= accel * dt;
    else if (keys['arrowright'] || keys['d']) player.vx += accel * dt;
    else player.vx *= Math.pow(friction, dt * 60);

    player.vx = Engine.clamp(player.vx, -maxSpeed, maxSpeed);

    if ((keys['arrowup'] || keys['w'] || keys[' ']) && player.onGround) {
      player.vy = -420;
      player.onGround = false;
    }

    player.vy += 1000 * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.x = Math.max(0, player.x);
    best = Math.max(best, player.x);

    player.onGround = false;
    if (player.vy >= 0) {
      for (const p of platforms) {
        const prevBottom = player.y + player.h - player.vy * dt;
        if (
          player.x + player.w > p.x && player.x < p.x + p.w &&
          prevBottom <= p.y && player.y + player.h >= p.y
        ) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.onGround = true;
          if (p.goal) {
            running = false;
            Engine.overlay(stage, { title: 'CROSSED THE ICE', subtitle: 'Steady hands on a slick run.', onAction: reset });
          }
        }
      }
    }

    camX += (player.x - W * 0.35 - camX) * Math.min(1, dt * 6);
    if (camX < 0) camX = 0;

    if (player.y > H + 60) {
      running = false;
      Engine.overlay(stage, {
        title: 'SLID OFF THE EDGE',
        subtitle: 'Distance: ' + Math.floor(best) + ' / ' + GOAL_DIST,
        onAction: reset
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#101a30');
    grd.addColorStop(1, '#0a0716');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    for (const p of platforms) {
      const sx = p.x - camX;
      if (sx + p.w < -20 || sx > W + 20) continue;
      ctx.fillStyle = p.goal ? '#ffd84c' : '#bdeeff';
      ctx.fillRect(sx, p.y, p.w, p.h);
    }

    ctx.fillStyle = '#ff4fa0';
    ctx.fillRect(player.x - camX, player.y, player.w, player.h);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('DIST ' + Math.floor(best) + ' / ' + GOAL_DIST, 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
