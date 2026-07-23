// Tiny shared engine used by every game page.
// Provides: keyboard state, a fixed-ish delta loop, AABB collision, and a
// win/lose overlay that sits on top of the canvas.
const Engine = (() => {
  function keys() {
    const state = {};
    const watched = ['arrowup','arrowdown','arrowleft','arrowright',' ','w','a','s','d'];
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      state[k] = true;
      if (watched.includes(k)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      state[e.key.toLowerCase()] = false;
    });
    return state;
  }

  function loop(update) {
    let last = performance.now();
    let stopped = false;
    function frame(t) {
      if (stopped) return;
      const dt = Math.min((t - last) / 1000, 0.033);
      last = t;
      update(dt);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return () => { stopped = true; };
  }

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function overlay(stageEl, { title, subtitle, buttonText = 'Play Again', onAction }) {
    let el = stageEl.querySelector('.game-overlay');
    if (!el) {
      el = document.createElement('div');
      el.className = 'game-overlay';
      stageEl.appendChild(el);
    }
    el.innerHTML =
      '<div class="overlay-title pixel">' + title + '</div>' +
      (subtitle ? '<div class="overlay-sub">' + subtitle + '</div>' : '') +
      '<button class="overlay-btn" type="button">' + buttonText + '</button>';
    el.classList.add('show');
    el.querySelector('.overlay-btn').addEventListener('click', () => {
      el.classList.remove('show');
      if (onAction) onAction();
    });
  }

  function hideOverlay(stageEl) {
    const el = stageEl.querySelector('.game-overlay');
    if (el) el.classList.remove('show');
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  return { keys, loop, aabb, overlay, hideOverlay, clamp };
})();
