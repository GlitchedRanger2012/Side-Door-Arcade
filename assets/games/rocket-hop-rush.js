(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const GROUND_Y = H - 50;
  const GOAL_DIST = 3000;
  const MAX_CHARGE = 0.8;

  let player, platforms, camX, running, best, charging, chargeTime, facing, wasSpace;

  function genPlatforms() {
    const list = [{ x: 0, y: GROUND_Y, w: 200, h: 16 }];
    let x = 200;
    while (x < GOAL_DIST + 260) {
      const w = 70 + Math.random() * 50;
      const gap = 90 + Math.random() * 130;
      x += gap;
      const y = GROUND_Y - (Math.random() < 0.4 ? 30 + Math.random() * 50 : 0);
      list.push({ x, y, w, h: 16 });
      x += w;
    }
    list.push({ x: GOAL_DIST + 220, y: GROUND_Y, w: 260, h: 16, goal: true });
    return list;
  }

  function reset() {
    platforms = genPlatforms();
    player = { x: 20, y: GROUND_Y - 24, w: 22, h: 24, vx: 0, vy: 0, onGround: false };
    camX = 0;
    running = true;
    best = 0;
    charging = false;
    chargeTime = 0;
    facing = 1;
    wasSpace = false;
    Engine.hideOverlay(stage);
  }

  function update(dt) {
    if (!running) return;
    const moveSpeed = 170;
    let moveInput = 0;
    if (keys['arrowleft'] || keys['a']) { moveInput = -1; facing = -1; }
    else if (keys['arrowright'] || keys['d']) { moveInput = 1; facing = 1; }

    const spaceNow = keys[' '] || keys['arrowup'] || keys['w'];

    if (player.onGround && !charging && spaceNow) {
      charging = true; chargeTime = 0;
    }
    if (charging) {
      chargeTime = Math.min(MAX_CHARGE, chargeTime + dt);
      player.vx = 0;
    } else {
      player.vx = moveInput * moveSpeed;
    }

    if (charging && !spaceNow) {
      const c = chargeTime / MAX_CHARGE;
      player.vy = -(360 + c * 480);
      player.vx = facing * (180 + c * 340);
      player.onGround = false;
      charging = false;
    }
    wasSpace = spaceNow;

    if (!charging) {
      player.vy += 1050 * dt;
      player.x += player.vx * dt;
      player.y += player.vy * dt;
    }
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
            Engine.overlay(stage, { title: 'LANDED THE RUSH', subtitle: 'Every boost paid off.', onAction: reset });
          }
        }
      }
    }

    camX += (player.x - W * 0.35 - camX) * Math.min(1, dt * 6);
    if (camX < 0) camX = 0;

    if (player.y > H + 60) {
      running = false;
      Engine.overlay(stage, {
        title: 'MISSED THE LANDING',
        subtitle: 'Distance: ' + Math.floor(best) + ' / ' + GOAL_DIST,
        onAction: reset
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0716';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#211a38';
    ctx.fillRect(0, H - 10, W, 10);

    for (const p of platforms) {
      const sx = p.x - camX;
      if (sx + p.w < -20 || sx > W + 20) continue;
      ctx.fillStyle = p.goal ? '#ffd84c' : '#5cffe0';
      ctx.fillRect(sx, p.y, p.w, p.h);
    }

    if (charging) {
      const c = chargeTime / MAX_CHARGE;
      ctx.fillStyle = '#ff4fa0';
      ctx.fillRect(player.x - camX, player.y + player.h + 6, player.w, 4);
      ctx.fillStyle = '#ffd84c';
      ctx.fillRect(player.x - camX, player.y + player.h + 6, player.w * c, 4);
    }

    ctx.fillStyle = '#ede7fb';
    ctx.fillRect(player.x - camX, player.y, player.w, player.h);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('DIST ' + Math.floor(best) + ' / ' + GOAL_DIST + '   HOLD SPACE TO CHARGE', 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
