(function () {
  const canvas = document.getElementById('c');
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const keys = Engine.keys();
  const W = canvas.width, H = canvas.height;
  const SURVIVE_TARGET = 30;
  const lanes = [H * 0.25, H * 0.5, H * 0.75];

  let lane, py, blades, t, spawnTimer, speed, running, lastKeyState;

  function reset() {
    lane = 1;
    py = lanes[lane];
    blades = [];
    t = 0;
    spawnTimer = 0;
    speed = 220;
    running = true;
    lastKeyState = { up: false, down: false };
    Engine.hideOverlay(stage);
  }

  function update(dt) {
    if (!running) return;
    t += dt;
    speed = 220 + t * 8;

    const upNow = keys['arrowup'] || keys['w'];
    const downNow = keys['arrowdown'] || keys['s'];
    if (upNow && !lastKeyState.up) lane = Engine.clamp(lane - 1, 0, 2);
    if (downNow && !lastKeyState.down) lane = Engine.clamp(lane + 1, 0, 2);
    lastKeyState.up = upNow; lastKeyState.down = downNow;

    py += (lanes[lane] - py) * Math.min(1, dt * 10);

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = Math.max(0.55, 1.1 - t * 0.01);
      const l = Math.floor(Math.random() * 3);
      blades.push({ x: W + 20, lane: l, r: 16, spin: 0 });
    }

    for (const b of blades) {
      b.x -= speed * dt;
      b.spin += dt * 8;
    }
    blades = blades.filter((b) => b.x > -30);

    const player = { x: 70, y: py, w: 26, h: 26 };
    const pBox = { x: player.x - player.w / 2, y: player.y - player.h / 2, w: player.w, h: player.h };
    for (const b of blades) {
      const bBox = { x: b.x - b.r, y: lanes[b.lane] - b.r, w: b.r * 2, h: b.r * 2 };
      if (Engine.aabb(pBox, bBox)) {
        running = false;
        Engine.overlay(stage, {
          title: 'SLICED',
          subtitle: 'Survived ' + t.toFixed(1) + 's / ' + SURVIVE_TARGET + 's',
          onAction: reset
        });
      }
    }

    if (t >= SURVIVE_TARGET) {
      running = false;
      Engine.overlay(stage, { title: 'CLEARED THE GAUNTLET', subtitle: 'Full run survived.', onAction: reset });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0716';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#211a38';
    lanes.forEach((ly) => {
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(W, ly);
      ctx.stroke();
    });

    ctx.fillStyle = '#ff4fa0';
    blades.forEach((b) => {
      ctx.save();
      ctx.translate(b.x, lanes[b.lane]);
      ctx.rotate(b.spin);
      ctx.beginPath();
      ctx.moveTo(0, -b.r); ctx.lineTo(b.r, 0); ctx.lineTo(0, b.r); ctx.lineTo(-b.r, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    ctx.fillStyle = '#5cffe0';
    ctx.fillRect(70 - 13, py - 13, 26, 26);

    ctx.fillStyle = '#9186b3';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('TIME ' + t.toFixed(1) + ' / ' + SURVIVE_TARGET, 10, 20);
  }

  reset();
  Engine.loop((dt) => { update(dt); draw(); });
})();
