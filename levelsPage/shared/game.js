// Dash Duel — shared game engine for every level.
//
// play.html?level=N loads levels/registry.js (the list of levels), then this
// file, which loads levels/<file> for level N and runs it.
//
// The world is always simulated in a fixed 840x420 coordinate space at a
// fixed 60 steps per second, so the game plays the same on any screen size
// and any refresh rate (60Hz laptops, 120Hz phones, ...).

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Physics core (pure: no DOM; also used by tools/ for the level checker)
  // ---------------------------------------------------------------------------
  const W = 840;
  const H = 420;
  const GROUND_H = 48;
  const GROUND_Y = H - GROUND_H;
  const GRAVITY = 0.8;
  const JUMP_V = -12;
  const PAD_V = -16.5;        // yellow jump pad launch (about twice a normal jump's height)
  const PLAYER_X = 120;
  const PLAYER_SIZE = 30;
  const LAND_TOLERANCE = 8;   // forgive clipping a platform's top corner by a few px
  const TAU = Math.PI * 2;

  // Level objects. x = distance along the course, lift = height of the
  // object's bottom above the ground.
  //   block     deadly box (on the ground, or floating with `lift`)
  //   spike     deadly triangle; `flip: true` hangs it point-down from `lift + h`
  //   platform  solid slab you can land on; its top is `lift` above ground
  //   pillar    solid column from the ground (or pit floor) up to `lift`
  //   riser     pillar that grows to `lift` as you approach (outline shown early)
  //   pad       yellow jump pad: launches you high when you touch it
  //   gap       pit in the ground: fall in and you're out
  //   finish    the flag
  // Any block, spike or platform can move up and down with
  //   move: { amp: <px>, every: <course px per full cycle>, phase: <0..1> }
  function buildLevel(def) {
    const gaps = def.objects.filter((o) => o.type === 'gap');
    const overGap = (o) => gaps.some((g) => o.x < g.x + g.w && o.x + o.w > g.x);
    return def.objects.map((o, id) => {
      const lift = o.lift || 0;
      const b = { ...o, id, lift };
      switch (o.type) {
        case 'block':
        case 'spike':
          b.y = GROUND_Y - lift - o.h;
          b.deadly = true;
          break;
        case 'platform':
          b.h = o.h || 16;
          b.y = GROUND_Y - lift;
          b.solid = true;
          break;
        case 'pillar':
        case 'riser':
          b.h = lift + GROUND_H;
          b.y = GROUND_Y - lift;
          b.solid = true;
          b.inPit = overGap(b);
          if (o.type === 'riser') { b.lead = o.lead || 560; b.span = o.span || 240; }
          break;
        case 'pad':
          b.w = o.w || 36;
          b.h = 10;
          b.y = GROUND_Y - lift - 10;
          b.pad = true;
          break;
        case 'gap':
          b.y = GROUND_Y;
          b.h = GROUND_H;
          break;
        case 'finish':
          b.w = 40;
          b.h = 60;
          b.y = GROUND_Y - 60;
          break;
        default:
          throw new Error('Unknown level object type: ' + o.type);
      }
      return b;
    });
  }

  // Where an object is when the course has scrolled by `scroll`
  // (x in screen space). Movement depends only on scroll, so it is exactly
  // repeatable every attempt — and the level checker sees the same thing.
  function rectAt(o, scroll) {
    let y = o.y;
    let h = o.h;
    if (o.move) {
      const m = o.move;
      y += m.amp * Math.sin(TAU * ((scroll / m.every) + (m.phase || 0)));
    } else if (o.type === 'riser') {
      const dist = o.x - scroll - PLAYER_X;
      const p = Math.max(0, Math.min(1, (o.lead - dist) / o.span));
      const cur = o.lift * p;
      y = GROUND_Y - cur;
      h = cur + GROUND_H;
    }
    return { x: o.x - scroll, y, w: o.w, h };
  }

  function overlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  // The part of a hazard that actually kills. Spikes use their wide half so
  // brushing the empty corners of the triangle is safe. `grow` enlarges
  // every hitbox (used by the checker for safety margins).
  function hitbox(o, r, grow) {
    if (o.type === 'spike') {
      const y = o.flip ? r.y : r.y + o.h * 0.35;
      return { x: r.x + o.w * 0.25 - grow, y: y - grow, w: o.w * 0.5 + grow * 2, h: o.h * 0.65 + grow * 2 };
    }
    return { x: r.x + 2 - grow, y: r.y + 2 - grow, w: r.w - 4 + grow * 2, h: r.h - 4 + grow * 2 };
  }

  function newState() {
    return { scrollX: 0, y: GROUND_Y - PLAYER_SIZE, vy: 0, grounded: true, on: -1 };
  }

  // Only objects near the player matter for collisions.
  const near = (o, scroll) => o.x - scroll < PLAYER_X + PLAYER_SIZE + 20 && o.x + o.w - scroll > PLAYER_X - 20;

  // Advance one fixed step. `jump` = start a jump this step (only works when
  // grounded). Mutates `s`; returns 'run', 'dead' or 'win'.
  function step(s, objects, speed, jump, grow) {
    grow = grow || 0;
    const px = PLAYER_X;
    const ps = PLAYER_SIZE;

    if (jump && s.grounded) {
      s.vy = JUMP_V;
      s.grounded = false;
      s.on = -1;
    }

    const prevScroll = s.scrollX;
    const prevY = s.y;
    s.scrollX += speed;
    s.vy += GRAVITY;
    s.y += s.vy;
    s.grounded = false;

    // Keep riding the platform we stood on (it may be moving or rising).
    if (s.on >= 0) {
      const r = rectAt(objects[s.on], s.scrollX);
      if (s.vy >= 0 && r.x < px + ps && r.x + r.w > px) {
        s.y = r.y - ps;
        s.vy = 0;
        s.grounded = true;
      } else {
        s.on = -1;
      }
    }

    // Ground, unless the player is entirely over a pit.
    let supported = true;
    for (const o of objects) {
      if (o.type === 'gap' && o.x - s.scrollX <= px && o.x + o.w - s.scrollX >= px + ps) { supported = false; break; }
    }
    if (supported && s.y + ps >= GROUND_Y) {
      if (prevY + ps > GROUND_Y + LAND_TOLERANCE) return 'dead';   // hit the far wall of a pit
      s.y = GROUND_Y - ps;
      s.vy = 0;
      s.grounded = true;
      s.on = -1;
    }
    if (s.y > H) return 'dead';                                    // fell into a pit

    for (const o of objects) {
      if (!o.solid || !near(o, s.scrollX)) continue;
      if (o.id === s.on && s.grounded) continue;
      const r = rectAt(o, s.scrollX);
      if (!overlap(px, s.y, ps, ps, r.x, r.y, r.w, r.h)) continue;
      const rp = rectAt(o, prevScroll);
      if (s.vy >= 0 && prevY + ps <= rp.y + LAND_TOLERANCE) {
        s.y = r.y - ps;           // landed on top
        s.vy = 0;
        s.grounded = true;
        s.on = o.id;
      } else if (s.vy < 0 && prevY >= rp.y + rp.h - LAND_TOLERANCE) {
        s.y = r.y + r.h;          // bumped head on the underside
        s.vy = 0;
      } else {
        return 'dead';            // ran into the side of it
      }
    }

    for (const o of objects) {
      if (!o.pad || !near(o, s.scrollX)) continue;
      const r = rectAt(o, s.scrollX);
      if (s.vy >= 0 && overlap(px, s.y, ps, ps, r.x, r.y, r.w, r.h)) {
        s.vy = PAD_V;
        s.grounded = false;
        s.on = -1;
      }
    }

    for (const o of objects) {
      if (!o.deadly || !near(o, s.scrollX)) continue;
      const b = hitbox(o, rectAt(o, s.scrollX), grow);
      if (overlap(px, s.y, ps, ps, b.x, b.y, b.w, b.h)) return 'dead';
    }

    const finish = objects.find((o) => o.type === 'finish');
    if (finish && finish.x - s.scrollX < px) return 'win';
    return 'run';
  }

  const core = { W, H, GROUND_Y, PLAYER_X, PLAYER_SIZE, buildLevel, rectAt, newState, step };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = core;   // Node (level checker)
    return;
  }

  // ---------------------------------------------------------------------------
  // Browser: find the requested level in the registry and load its data file
  // ---------------------------------------------------------------------------
  const registry = window.DASH_LEVELS || [];
  const number = parseInt(new URLSearchParams(location.search).get('level'), 10);
  const entry = registry[number - 1];
  if (!entry) {
    location.replace('../selectLevelPage/levels.html');
    return;
  }
  const script = document.createElement('script');
  script.src = 'levels/' + entry.file;
  script.onload = () => run({ ...window.DASH_LEVEL, number, total: registry.length, name: entry.name });
  script.onerror = () => { document.getElementById('overlayTitle').textContent = 'Could not load this level'; };
  document.head.appendChild(script);

  // ---------------------------------------------------------------------------
  // Browser game
  // ---------------------------------------------------------------------------
  function run(def) {
    const objects = buildLevel(def);
    const gaps = objects.filter((o) => o.type === 'gap');
    const finishX = objects.find((o) => o.type === 'finish').x;
    const STEP_MS = 1000 / 60;
    const JUMP_BUFFER_STEPS = 8;     // a tap slightly before landing still counts
    const RESTART_GUARD_MS = 350;    // ignore taps right after dying

    const $ = (id) => document.getElementById(id);
    const stage = $('stage');
    const canvas = $('game');
    const ctx = canvas.getContext('2d');
    const scoreEl = $('score');
    const attemptEl = $('attempt');
    const barEl = $('bar');
    const overlayEl = $('overlay');
    const titleEl = $('overlayTitle');
    const textEl = $('overlayText');
    const hintEl = $('overlayHint');
    const restartBtn = $('restartBtn');
    const nextBtn = $('nextBtn');
    const prevBtn = $('prevBtn');
    const levelsBtn = $('levelsBtn');

    document.title = 'Level ' + def.number + ' · ' + def.name + ' · Dash Duel';
    $('levelTitle').textContent = 'Level ' + def.number + ' · ' + def.name;

    // ---- Progress storage (some private-browsing modes throw on localStorage)
    const store = {
      get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
      set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    };
    const isCompleted = (n) => store.get('level' + n + 'Completed') === 'true';
    const bestKey = 'level' + def.number + 'Best';
    const levelPath = (n) => 'play.html?level=' + n;

    // ---- State
    // mode: 'ready' (waiting for first input), 'run', 'paused', 'dead', 'win'
    let mode = 'ready';
    let s = newState();
    let score = 0;
    let attempt = 0;
    let passed = new Set();
    let jumpBuffer = 0;
    let held = false;
    let endedAt = 0;
    let acc = 0;
    let last = performance.now();
    let particles = [];

    const progress = () => Math.min(1, s.scrollX / (finishX - PLAYER_X));

    // ---- Sizing: fit a 2:1 stage into the viewport, render sharp on hi-DPI
    function resize() {
      const top = document.querySelector('.topbar');
      const hint = document.querySelector('.rotate-hint');
      const gutter = 12;
      // Use the smaller of the layout and visible viewport: innerWidth can be
      // inflated when something is momentarily too wide, and clientHeight can
      // include the area under Safari's toolbars. Then subtract the body's
      // safe-area padding (notches / home bar).
      const de = document.documentElement;
      const bs = getComputedStyle(document.body);
      const vw = Math.min(de.clientWidth, window.innerWidth)
        - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight);
      const vh = Math.min(de.clientHeight, window.innerHeight)
        - parseFloat(bs.paddingTop) - parseFloat(bs.paddingBottom);
      const availW = vw - gutter * 2;
      const availH = vh - gutter * 2
        - (top ? top.offsetHeight : 0) - (hint ? hint.offsetHeight + 10 : 0);
      let w = Math.min(availW, W);
      let h = w / 2;
      if (h > availH) { h = Math.max(availH, 120); w = h * 2; }
      w = Math.floor(w); h = Math.floor(w / 2);

      stage.style.width = w + 'px';
      stage.style.height = h + 'px';
      stage.classList.toggle('compact', h < 230);   // small phones held upright
      document.documentElement.style.setProperty('--stage-w', w + 'px');

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      render();
    }

    // ---- Overlay / buttons
    function show(el, on) { if (el) el.hidden = !on; }

    function showOverlay(title, text, hint, buttons) {
      titleEl.textContent = title;
      textEl.textContent = text;
      hintEl.textContent = hint || '';
      hintEl.hidden = !hint;
      show(restartBtn, buttons.restart);
      show(prevBtn, buttons.prev && def.number > 1);
      show(nextBtn, buttons.next && def.number < def.total && isCompleted(def.number));
      show(levelsBtn, buttons.levels);
      overlayEl.hidden = false;
    }
    function hideOverlay() { overlayEl.hidden = true; }

    function start() {
      s = newState();
      score = 0;
      passed = new Set();
      jumpBuffer = 0;
      particles = [];
      attempt++;
      scoreEl.textContent = '0';
      attemptEl.textContent = String(attempt);
      barEl.style.width = '0%';
      mode = 'run';
      acc = 0;
      last = performance.now();
      hideOverlay();
    }

    function burst(color, n) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU;
        const v = 2 + Math.random() * 5;
        particles.push({ x: PLAYER_X + 15, y: s.y + 15, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 40 + Math.random() * 20, color });
      }
    }

    function end(win) {
      mode = win ? 'win' : 'dead';
      endedAt = performance.now();
      held = false;
      const pct = win ? 100 : Math.floor(progress() * 100);
      const best = Math.max(pct, parseInt(store.get(bestKey) || '0', 10) || 0);
      store.set(bestKey, String(best));
      if (win) {
        store.set('level' + def.number + 'Completed', 'true');
        burst('#4ade80', 30);
        const isFinal = def.number >= def.total;
        showOverlay(
          isFinal ? 'YOU BEAT DASH DUEL!' : 'LEVEL COMPLETE!',
          'Score ' + score + ' · ' + attempt + (attempt === 1 ? ' attempt' : ' attempts'),
          isFinal ? 'Every level cleared. Nice running.' : '',
          { restart: true, next: true, prev: true, levels: true }
        );
      } else {
        burst('#38bdf8', 22);
        showOverlay('GAME OVER', pct + '% · best ' + best + '% · attempt ' + attempt,
          'Tap, or press Space, to try again',
          { restart: true, next: true, prev: true, levels: true });
      }
    }

    function pause() {
      if (mode !== 'run') return;
      mode = 'paused';
      held = false;
      showOverlay('PAUSED', Math.floor(progress() * 100) + '%', 'Tap, or press Space, to resume', { levels: true });
    }

    function resume() {
      mode = 'run';
      acc = 0;
      last = performance.now();
      hideOverlay();
    }

    // ---- Input: one "press" handler for keyboard, mouse, touch and pen
    function press() {
      if (mode === 'ready') { start(); return; }
      if (mode === 'paused') { resume(); return; }
      if (mode === 'dead' || mode === 'win') {
        if (performance.now() - endedAt > RESTART_GUARD_MS) start();
        return;
      }
      held = true;
      jumpBuffer = JUMP_BUFFER_STEPS;
    }
    function release() { held = false; }

    const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
    document.addEventListener('keydown', (e) => {
      if (JUMP_KEYS.includes(e.code)) {
        e.preventDefault();                 // stop page scroll / re-clicking a focused button
        if (!e.repeat) press();
      } else if (e.code === 'Enter' && (mode === 'dead' || mode === 'win')) {
        e.preventDefault();
        start();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        mode === 'paused' ? resume() : pause();
      }
    });
    document.addEventListener('keyup', (e) => { if (JUMP_KEYS.includes(e.code)) release(); });

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a')) return;   // let overlay buttons work normally
      e.preventDefault();
      press();
    });
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    stage.addEventListener('contextmenu', (e) => e.preventDefault()); // long-press menu on mobile

    restartBtn.addEventListener('click', start);
    nextBtn.addEventListener('click', () => { location.href = levelPath(def.number + 1); });
    prevBtn.addEventListener('click', () => { location.href = levelPath(def.number - 1); });
    levelsBtn.addEventListener('click', () => { location.href = '../selectLevelPage/levels.html'; });

    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    window.addEventListener('blur', pause);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 150));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);

    // ---- Simulation tick
    function tick() {
      const jump = s.grounded && (jumpBuffer > 0 || held);
      if (jump) jumpBuffer = 0;
      else if (jumpBuffer > 0) jumpBuffer--;

      const wasAirborne = !s.grounded;
      const vyBefore = s.vy;
      const result = step(s, objects, def.speed, jump);
      if (s.vy < -14 && vyBefore >= 0) burst('#facc15', 8);        // pad launch sparkle
      else if (wasAirborne && s.grounded) burst('rgba(255,255,255,.5)', 3);

      for (const o of objects) {
        if (o.deadly && !passed.has(o) && o.x + o.w - s.scrollX < PLAYER_X) {
          passed.add(o);
          score++;
          scoreEl.textContent = String(score);
        }
      }
      barEl.style.width = (progress() * 100).toFixed(1) + '%';

      if (result !== 'run') end(result === 'win');
    }

    function updateParticles() {
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life--;
      }
      particles = particles.filter((p) => p.life > 0);
    }

    // ---- Rendering (in 840x420 world units)
    function render() {
      const sc = s.scrollX;
      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = '#1c2333';
      ctx.fillRect(0, 0, W, H);

      // parallax sky stripes
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = 'rgba(255,255,255,' + 0.02 * (3 - i) + ')';
        ctx.fillRect(0, 80 * i + 30, W, 8);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      for (let i = 0; i < 6; i++) {
        const x = ((i * 190 - sc * 0.3) % (W + 200) + W + 200) % (W + 200) - 100;
        ctx.fillRect(x, 110 + (i % 3) * 45, 60, 4);
      }

      // ground with scrolling tick marks so speed is readable
      ctx.fillStyle = '#2f3b59';
      ctx.fillRect(0, GROUND_Y, W, GROUND_H);
      ctx.fillStyle = '#3b4a6e';
      for (let x = -(sc % 40); x < W; x += 40) ctx.fillRect(x, GROUND_Y + 14, 20, 3);
      ctx.fillStyle = '#4b5d86';
      ctx.fillRect(0, GROUND_Y, W, 2);

      // pits
      for (const g of gaps) {
        const gx = g.x - sc;
        if (gx > W || gx + g.w < 0) continue;
        const grad = ctx.createLinearGradient(0, GROUND_Y, 0, H);
        grad.addColorStop(0, '#0b0e16');
        grad.addColorStop(1, '#05070b');
        ctx.fillStyle = grad;
        ctx.fillRect(gx, GROUND_Y, g.w, GROUND_H);
        ctx.fillStyle = '#4b5d86';
        ctx.fillRect(gx - 2, GROUND_Y, 2, GROUND_H);
        ctx.fillRect(gx + g.w, GROUND_Y, 2, GROUND_H);
      }

      ctx.lineWidth = 2;
      for (const o of objects) {
        if (o.type === 'gap') continue;
        const r = rectAt(o, sc);
        if (r.x > W + 50 || r.x + r.w < -50) continue;

        if (o.move) {
          // show the path a moving object travels, so it can be read early
          const top = o.y - o.move.amp, bottom = o.y + o.h + o.move.amp;
          ctx.fillStyle = 'rgba(255,255,255,0.07)';
          ctx.fillRect(r.x + r.w / 2 - 3, top, 6, bottom - top);
        }

        if (o.type === 'block') {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(r.x, r.y, r.w, r.h);
          ctx.strokeStyle = '#b91c1c';
          ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
        } else if (o.type === 'spike') {
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#b91c1c';
          ctx.beginPath();
          if (o.flip) {
            ctx.moveTo(r.x, r.y);
            ctx.lineTo(r.x + r.w / 2, r.y + o.h);
            ctx.lineTo(r.x + r.w, r.y);
          } else {
            ctx.moveTo(r.x, r.y + o.h);
            ctx.lineTo(r.x + r.w / 2, r.y);
            ctx.lineTo(r.x + r.w, r.y + o.h);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (o.solid) {
          if (o.type === 'riser') {
            // dashed outline of the full height, visible before it rises
            ctx.save();
            ctx.setLineDash([6, 6]);
            ctx.strokeStyle = 'rgba(74,222,128,0.45)';
            ctx.strokeRect(r.x + 1, GROUND_Y - o.lift + 1, r.w - 2, o.lift - 2);
            ctx.restore();
          }
          const bottom = o.inPit ? H : (o.type === 'platform' ? r.y + r.h : GROUND_Y);
          const hh = bottom - r.y;
          if (hh > 0.5) {
            ctx.fillStyle = o.type === 'platform' ? '#22c55e' : '#16a34a';
            ctx.fillRect(r.x, r.y, r.w, hh);
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(r.x, r.y, r.w, Math.min(3, hh));
            ctx.strokeStyle = '#15803d';
            if (hh > 4) ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, hh - 2);
          }
        } else if (o.pad) {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.moveTo(r.x, r.y + r.h);
          ctx.quadraticCurveTo(r.x + r.w / 2, r.y - r.h, r.x + r.w, r.y + r.h);
          ctx.closePath();
          ctx.fill();
          // soft upward glow that fades out, so it never reads as a solid box
          const glow = ctx.createLinearGradient(0, r.y - 36, 0, r.y + r.h);
          glow.addColorStop(0, 'rgba(250,204,21,0)');
          glow.addColorStop(1, 'rgba(250,204,21,0.28)');
          ctx.fillStyle = glow;
          ctx.fillRect(r.x + 4, r.y - 36, r.w - 8, 36 + r.h);
        } else if (o.type === 'finish') {
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(r.x, GROUND_Y - 60, 4, 60);
          for (let row = 0; row < 3; row++) {
            for (let c = 0; c < 4; c++) {
              ctx.fillStyle = (row + c) % 2 ? '#111827' : '#f8fafc';
              ctx.fillRect(r.x + 4 + c * 9, GROUND_Y - 60 + row * 8, 9, 8);
            }
          }
        }
      }

      // player (tilts while airborne); hidden once it has crashed
      if (mode !== 'dead') {
        const px = PLAYER_X, py = s.y, ps = PLAYER_SIZE;
        ctx.save();
        ctx.translate(px + ps / 2, py + ps / 2);
        if (!s.grounded) ctx.rotate(Math.max(-0.35, Math.min(0.35, s.vy * 0.03)));
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-ps / 2, -ps / 2, ps, ps);
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(-ps / 2 + 1, -ps / 2 + 1, ps - 2, ps - 2);
        ctx.fillStyle = '#000';
        ctx.fillRect(-ps / 2 + 6, -ps / 2 + 8, 5, 5);
        ctx.fillRect(ps / 2 - 11, -ps / 2 + 8, 5, 5);
        ctx.fillRect(-ps / 2 + 8, ps / 2 - 12, ps - 16, 4);
        ctx.restore();
      }

      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
      }
      ctx.globalAlpha = 1;

      if (mode !== 'run' && !(mode === 'dead' && performance.now() - endedAt < 250)) {
        ctx.fillStyle = 'rgba(0,0,0,.45)';
        ctx.fillRect(0, 0, W, H);
      }
    }

    // ---- Main loop: fixed 60Hz simulation, render every frame
    let partAcc = 0;
    function frame(now) {
      const dt = Math.min(now - last, 100);   // clamp so a hitch can't teleport the player
      if (mode === 'run') {
        acc += dt;
        while (acc >= STEP_MS && mode === 'run') {
          tick();
          acc -= STEP_MS;
        }
      }
      partAcc += dt;
      while (partAcc >= STEP_MS) { updateParticles(); partAcc -= STEP_MS; }
      last = now;
      render();
      requestAnimationFrame(frame);
    }

    resize();
    showOverlay(def.name, 'Level ' + def.number + ' of ' + def.total,
      (def.hint ? def.hint + ' · ' : '') + 'Tap or press Space to start',
      { levels: true });
    requestAnimationFrame(frame);
  }
})();
