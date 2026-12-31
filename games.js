// SPDX-License-Identifier: 0BSD
// Two small games, drawn on a canvas. <div class="game" data-game="roll"> or "snake"
(() => {
'use strict';
const img = src => Object.assign(new Image(), { src });
const ART = { roll: img('/images/play/roll.webp'), oops: img('/images/play/oops.webp'), mark: img('/mark.png') };
const best = (k, v) => { try { const b = +localStorage.getItem(k) || 0; if (v > b) { localStorage.setItem(k, v); return v; } return b; } catch { return v || 0; } };
const FONT = '"Helvetica Neue",Helvetica,Arial,"Liberation Sans",sans-serif';
let active = null;

function board(box, label, ratio) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), b = { box, c, g, w: 0, h: 0 };
  c.tabIndex = 0; c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); box.append(c);
  b.size = () => {
    const d = Math.min(devicePixelRatio || 1, 2); b.w = box.clientWidth; b.h = ratio(b.w); c.style.height = b.h + 'px';
    c.width = b.w * d; c.height = b.h * d; g.setTransform(d, 0, 0, d, 0, 0); if (b.draw) b.draw();
  };
  new ResizeObserver(() => { if (box.clientWidth !== b.w) b.size(); }).observe(box);
  b.text = (t, x, y, px, al = 'left', col = '#fff') => { g.font = `700 ${px}px ${FONT}`; g.textAlign = al; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = 'rgb(4 14 40/.75)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
  let last = 0;
  b.run = step => { const f = now => { const dt = Math.min((now - last) / 1000, .04); last = now; if (!b.on) return; step(dt); b.draw(); requestAnimationFrame(f); }; b.on = true; requestAnimationFrame(n => { last = n; f(n); }); };
  return b;
}
function sky(b) {
  const { g, w, h } = b, s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#061235'); s.addColorStop(1, '#12489c'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgb(255 255 255/.55)'; for (let i = 1; i < 46; i++) g.fillRect((i * 197.3) % w, (i * 71.7) % (h * .7), i % 5 ? 1 : 2, i % 5 ? 1 : 2);
}
function steel(g, x, y, w, h) { const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, '#f2f4f6'); s.addColorStop(.12, '#c3c9cf'); s.addColorStop(1, '#6f7780'); g.fillStyle = s; g.fillRect(x, y, w, h); }

/* ---- The robot rolls, and jumps over what's in the way ---- */
const THINGS = {
  floppy: { w: 34, h: 34, draw(g) { g.fillStyle = '#15181c'; g.fillRect(0, 0, 34, 34); g.fillStyle = '#3a78d8'; g.fillRect(1.5, 1.5, 31, 31); g.fillStyle = '#dfe3e7'; g.fillRect(9, 1.5, 17, 11); g.fillStyle = '#4a5159'; g.fillRect(19, 3, 4, 8); g.fillStyle = '#fff'; g.fillRect(6, 17, 22, 15.5); g.fillStyle = '#c4271f'; g.fillRect(6, 17, 22, 3); g.fillStyle = '#aab1b8'; g.fillRect(9, 24, 16, 1.5); g.fillRect(9, 28, 11, 1.5); } },
  stack: { w: 34, h: 66, draw(g) { THINGS.floppy.draw(g); g.translate(0, 33); THINGS.floppy.draw(g); } },
  page: { w: 34, h: 44, draw(g) { g.fillStyle = '#15181c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(23, 0); g.lineTo(34, 11); g.lineTo(34, 44); g.lineTo(0, 44); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(1.5, 1.5); g.lineTo(22, 1.5); g.lineTo(32.5, 12); g.lineTo(32.5, 42.5); g.lineTo(1.5, 42.5); g.fill(); g.fillStyle = '#b9c0c7'; g.beginPath(); g.moveTo(22, 1.5); g.lineTo(22, 12); g.lineTo(32.5, 12); g.fill(); g.fillStyle = '#c4271f'; g.font = `700 14px ${FONT}`; g.textAlign = 'center'; g.fillText('404', 17, 31); } },
  bug: { w: 40, h: 26, draw(g, t) { g.strokeStyle = '#0c0f0a'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 3; i++) { const k = Math.sin(t * 22 + i * 2) * 3; g.moveTo(13 + i * 8, 17); g.lineTo(10 + i * 8 + k, 26); } g.moveTo(5, 11); g.lineTo(-1, 3); g.stroke(); g.fillStyle = '#0c0f0a'; g.beginPath(); g.arc(7, 15, 7, 0, 7); g.fill(); g.beginPath(); g.ellipse(23, 14, 17, 13, 0, 0, 7); g.fill(); g.fillStyle = '#5fbf3a'; g.beginPath(); g.ellipse(23, 13.5, 15, 11, 0, 0, 7); g.fill(); g.fillStyle = '#0c0f0a'; g.fillRect(22.3, 3, 1.6, 21); for (const [x, y] of [[15, 11], [30, 9], [31, 18], [16, 18]]) { g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.fill(); } g.fillStyle = 'rgb(255 255 255/.5)'; g.beginPath(); g.ellipse(19, 6.5, 6, 2, -.2, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(4.5, 13, 2, 0, 7); g.fill(); } },
};
const TALL = 104;
function Roll(box) {
  const b = board(box, 'A game: the robot rolls along, and jumps over floppy disks and bugs', () => 250), { g } = b;
  let s = { state: 'ready', y: 0, vy: 0, t: 0, far: 0, marks: 0, things: [], coins: [], next: 0, held: false };
  const ground = () => b.h - 40, X = () => Math.min(90, b.w * .13), speed = () => Math.min(300 + s.far * .022, 640) * Math.max(.72, Math.min(1, b.w / 760)), score = () => Math.floor(s.far / 40) + s.marks * 10;
  const start = () => { s = { state: 'run', y: 0, vy: 0, t: 0, far: 0, marks: 0, things: [], coins: [], next: b.w * .9, held: false }; b.on = false; b.run(step); };
  const step = dt => {
    s.t += dt; const v = speed(), d = v * dt; s.far += d;
    s.vy += (s.held && s.vy < 0 ? 1180 : 2000) * dt; s.y = Math.min(0, s.y + s.vy * dt); if (s.y === 0) s.vy = 0;
    for (const o of s.things) o.x -= d + (o.kind === 'bug' ? 26 * dt : 0);
    for (const o of s.coins) o.x -= d;
    s.next -= d;
    if (s.next <= 0) {
      const kinds = s.far > 5200 ? ['floppy', 'page', 'bug', 'stack'] : s.far > 1600 ? ['floppy', 'page', 'bug'] : ['floppy', 'page'], kind = kinds[Math.random() * kinds.length | 0];
      s.things.push({ kind, x: b.w + 50 }); const gap = v * (1.12 + Math.random() * 1.0);
      if (Math.random() < .5) { const high = Math.random() < .5; for (let i = 0; i < 3; i++) s.coins.push({ x: b.w + 50 + gap / 2 + (i - 1) * 34, y: high ? 128 - Math.abs(i - 1) * 12 : 34 }); }
      s.next = gap;
    }
    s.things = s.things.filter(o => o.x > -60); const x = X(), y = ground() + s.y;
    s.coins = s.coins.filter(o => { if (Math.abs(o.x - x - 38) < 36 && Math.abs(ground() - o.y - (y - 48)) < 58) { s.marks++; return false; } return o.x > -30; });
    for (const o of s.things) { const k = THINGS[o.kind]; if (o.x + 5 < x + 62 && o.x + k.w - 5 > x + 16 && y > ground() - k.h + 7) { s.state = 'over'; s.at = performance.now(); s.y = 0; s.best = best('bryair-roll', score()); b.on = false; } }
  };
  b.draw = () => {
    sky(b); const { w } = b, G = ground();
    g.save(); g.translate(w * .72, G + 210); g.strokeStyle = 'rgb(190 200 214/.35)'; g.lineWidth = 16; g.beginPath(); g.ellipse(0, -40, 330, 62, -.22, 0, 7); g.stroke();
    const p = g.createRadialGradient(-50, -190, 20, 0, 0, 260); p.addColorStop(0, '#57b2f5'); p.addColorStop(1, '#0c3f94'); g.fillStyle = p; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill(); g.restore();
    steel(g, 0, G, w, b.h - G); g.fillStyle = 'rgb(30 36 44/.45)'; for (let x = -(s.far % 90); x < w; x += 90) { g.fillRect(x, G + 4, 1.5, b.h - G); g.beginPath(); g.arc(x + 9, G + 13, 2, 0, 7); g.fill(); } g.fillStyle = '#15181c'; g.fillRect(0, G - 1, w, 1.5);
    for (const o of s.coins) if (ART.mark.complete) g.drawImage(ART.mark, o.x - 16, G - o.y - 16 + Math.sin(s.t * 5 + o.x / 40) * 2, 32, 32);
    for (const o of s.things) { const k = THINGS[o.kind]; g.save(); g.translate(o.x, G - k.h); k.draw(g, s.t); g.restore(); }
    const over = s.state === 'over', a = over ? ART.oops : ART.roll, W = TALL * (a.naturalWidth / a.naturalHeight || .9);
    g.fillStyle = `rgb(0 0 0/${.32 + s.y / 700})`; g.beginPath(); g.ellipse(X() + 40, G + 5, 36 + s.y * .06, 5, 0, 0, 7); g.fill();
    g.save(); g.translate(X() + 40, G + 5 + s.y); g.rotate(over ? -.16 : s.y < 0 ? Math.max(-.16, Math.min(.12, s.vy / 4200)) : Math.sin(s.t * 14) * .012); if (a.complete && a.naturalWidth) g.drawImage(a, -W / 2, -TALL, W, TALL); g.restore();
    if (s.state !== 'ready') b.text(String(score()), w - 14, 30, 20, 'right');
    const big = w < 460 ? 20 : 26, small = w < 460 ? 14 : 16;
    if (s.state === 'ready') { b.text('Press space or tap to roll', w / 2, 74, big, 'center'); b.text('Hold it to jump higher', w / 2, 102, small, 'center', '#cfe4ff'); }
    if (over) { b.text('Oops. ' + score() + (score() && score() >= s.best ? ', your best!' : ', best ' + s.best), w / 2, 74, big, 'center'); b.text('Press space or tap to go again', w / 2, 102, small, 'center', '#cfe4ff'); }
  };
  const down = () => { active = game; if (s.state === 'run') { if (s.y === 0) { s.vy = -590; s.y = -.01; } s.held = true; } else if (s.state === 'ready' || performance.now() - s.at > 450) start(); }, up = () => { s.held = false; };
  b.c.addEventListener('pointerdown', e => { e.preventDefault(); b.c.focus({ preventScroll: true }); down(); }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const game = { down: k => { if (k === ' ' || k === 'ArrowUp' && s.state === 'run' || k === 'Enter' && s.state !== 'run') { down(); return true; } return s.state === 'run' && k === 'ArrowDown'; }, up, start, c: b.c, state: () => s };
  b.size(); for (const a of Object.values(ART)) a.addEventListener('load', () => { if (!b.on) b.draw(); }); return game;
}

/* ---- Snake, with a mask on ---- */
function Snake(box) {
  const NX = 20, NY = 14, b = board(box, 'A game: a steel snake that eats blue balls and grows', w => Math.round(w * NY / NX)), { g } = b;
  const DIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  let s = { state: 'ready' }, wait = 0;
  const fresh = () => ({ state: 'run', body: [[6, 7], [5, 7], [4, 7]], dir: [1, 0], turns: [], ball: [13, 7], eaten: 0 }); s = { ...fresh(), state: 'ready' };
  const place = () => { do s.ball = [Math.random() * NX | 0, Math.random() * NY | 0]; while (s.body.some(q => q[0] === s.ball[0] && q[1] === s.ball[1])); };
  const start = () => { s = fresh(); wait = .3; b.on = false; b.run(step); };
  const step = dt => {
    if ((wait -= dt) > 0) return; wait += 1 / Math.min(7 + s.eaten * .22, 13);
    s.dir = s.turns.shift() || s.dir; const head = [s.body[0][0] + s.dir[0], s.body[0][1] + s.dir[1]], eats = head[0] === s.ball[0] && head[1] === s.ball[1], rest = eats ? s.body : s.body.slice(0, -1);
    if (head[0] < 0 || head[1] < 0 || head[0] >= NX || head[1] >= NY || rest.some(q => q[0] === head[0] && q[1] === head[1])) { s.state = 'over'; s.at = performance.now(); s.best = best('bryair-snake', s.eaten); b.on = false; return; }
    s.body = [head, ...rest]; if (eats) { s.eaten++; if (s.body.length === NX * NY) { s.state = 'over'; s.at = performance.now(); s.best = best('bryair-snake', s.eaten); b.on = false; } else place(); }
  };
  b.draw = () => {
    sky(b); const u = b.w / NX, { w, h } = b; g.fillStyle = 'rgb(255 255 255/.045)'; for (let y = 0; y < NY; y++) for (let x = y % 2; x < NX; x += 2) g.fillRect(x * u, y * u, u, u);
    if (ART.mark.complete) g.drawImage(ART.mark, s.ball[0] * u - u * .1, s.ball[1] * u - u * .1, u * 1.2, u * 1.2);
    for (let i = s.body.length; i--;) {
      const [x, y] = s.body[i], cx = (x + .5) * u, cy = (y + .5) * u, r = u * (i ? .46 : .54), p = g.createRadialGradient(cx - r * .4, cy - r * .5, r * .1, cx, cy, r);
      if (!i) { g.fillStyle = '#b80d10'; g.strokeStyle = '#3c0304'; g.lineWidth = 1; const [dx, dy] = s.dir; for (const k of [-1, 1]) { g.beginPath(); const bx = cx - dy * k * r * .55, by = cy + dx * k * r * .55; g.moveTo(bx + dy * r * .3, by - dx * r * .3); g.lineTo(bx - dy * k * r * .5 - dx * r * .95, by + dx * k * r * .5 - dy * r * .95); g.lineTo(bx - dy * r * .3 - dx * r * .3, by + dx * r * .3 - dy * r * .3); g.closePath(); g.fill(); g.stroke(); } }
      p.addColorStop(0, i ? '#fff' : '#ff6a5c'); p.addColorStop(.45, i ? '#b9c0c7' : '#cf1014'); p.addColorStop(1, i ? '#5b636c' : '#6d0508'); g.fillStyle = p; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = 'rgb(4 10 26/.7)'; g.lineWidth = 1; g.stroke();
      if (!i) { const [dx, dy] = s.dir; for (const k of [-1, 1]) { const ex = cx + dx * r * .3 - dy * k * r * .38, ey = cy + dy * r * .3 + dx * k * r * .38; g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, r * .3, 0, 7); g.fill(); g.fillStyle = '#0a0a0c'; g.beginPath(); g.arc(ex + dx * r * .1, ey + dy * r * .1, r * .15, 0, 7); g.fill(); } }
    }
    const big = w < 460 ? 20 : 26, small = w < 460 ? 14 : 16; if (s.state !== 'ready') b.text(String(s.eaten), w - 12, 28, 20, 'right');
    if (s.state === 'ready') { b.text('Press an arrow key or swipe', w / 2, h * .28, big, 'center'); }
    if (s.state === 'over') { b.text('Ouch. ' + s.eaten + (s.eaten && s.eaten >= s.best ? ', your best!' : ', best ' + s.best), w / 2, h * .3, big, 'center'); b.text('Press space or tap to go again', w / 2, h * .3 + 28, small, 'center', '#cfe4ff'); }
  };
  const again = () => { active = game; if (s.state === 'ready' || s.state === 'over' && performance.now() - s.at > 450) start(); };
  const turn = d => { active = game; if (s.state === 'ready') { start(); } if (s.state !== 'run') return; const l = s.turns.at(-1) || s.dir; if (s.turns.length < 3 && d[0] !== -l[0] | d[1] !== -l[1] && (d[0] !== l[0] || d[1] !== l[1])) s.turns.push(d); };
  let from = null; b.c.style.touchAction = 'none';
  b.c.addEventListener('pointerdown', e => { e.preventDefault(); b.c.focus({ preventScroll: true }); from = [e.clientX, e.clientY]; b.c.setPointerCapture(e.pointerId); if (s.state !== 'run') again(); active = game; });
  b.c.addEventListener('pointermove', e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (Math.max(Math.abs(x), Math.abs(y)) < 22) return; turn(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]); from = [e.clientX, e.clientY]; });
  b.c.addEventListener('pointerup', () => { from = null; }); b.c.addEventListener('pointercancel', () => { from = null; });
  const game = { down: k => { if (DIR[k] && (s.state !== 'over')) { turn(DIR[k]); return true; } if ((k === ' ' || k === 'Enter') && s.state !== 'run') { again(); return true; } return !!DIR[k] && k.startsWith('Arrow') && performance.now() - s.at < 900; }, up() {}, start, c: b.c, state: () => s };
  b.size(); for (const a of Object.values(ART)) a.addEventListener('load', () => { if (!b.on) b.draw(); }); return game;
}

/* ---- Putting them on the page ---- */
const all = [], put = box => { const game = (box.dataset.game === 'snake' ? Snake : Roll)(box); all.push(game); game.c.addEventListener('focus', () => { active = game; }); return game; };
for (const box of document.querySelectorAll('.game[data-game]')) put(box);
const lost = document.querySelector('.lost');
if (lost) {
  // On the page for wrong addresses, the game takes the picture's place.
  const begin = () => { const box = Object.assign(document.createElement('div'), { className: 'game' }); lost.querySelector('img').replaceWith(box); play.remove(); const game = put(box); active = game; game.start(); game.c.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest' }); };
  const play = Object.assign(document.createElement('button'), { type: 'button', className: 'btn', textContent: 'Play', onclick: begin }); lost.querySelector('.go').append(play); all.push({ down: k => k === ' ' && play.isConnected && (begin(), true), up() {} });
}
const busy = t => t.closest('a,button,input,textarea,select,.term');
addEventListener('keydown', e => { if (e.ctrlKey || e.altKey || e.metaKey || busy(e.target)) return; const game = active || all[0], k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (!game) return; if (e.repeat && k === ' ') { if (active) e.preventDefault(); return; } if (game.down(k)) e.preventDefault(); });
addEventListener('keyup', e => { if (active && (e.key === ' ' || e.key === 'ArrowUp')) active.up(); });
window.bryairGames = all;
})();
