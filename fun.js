// SPDX-License-Identifier: 0BSD
// Snow, a small terminal, and a robot that rolls by. The site works without any of it.
(() => {
'use strict';
const $ = (s, at = document) => at.querySelector(s);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const typing = t => t.closest && t.closest('input,textarea,select,[contenteditable]');

/* ---- Snow: it falls, and stays on whatever sticks out ---- */
const LEDGES = 'nav a, .btn, .pic, .shots a, .post img, .game canvas, .term, footer';
let snow = null;
function snowing() {
  const c = make('canvas', { className: 'snow' }), g = c.getContext('2d'), piles = new Map(), flakes = [];
  let w, h, on = true, melt = 1, last = 0, raf;
  c.setAttribute('aria-hidden', 'true');
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); };
  const flake = y => ({ x: Math.random() * (w + 60) - 30, y, r: 1.2 + Math.random() ** 2 * 3, s: Math.random() * 6.3, v: 32 + Math.random() * 38 });
  const land = (f, was) => {
    for (const [e, p] of piles) {
      const b = p.box, i = Math.floor((f.x - b.left) / 4);
      if (i < 0 || i >= p.up.length) continue;
      const top = b.top - p.up[i];
      if (was > top + 3 || f.y < top) continue;
      const most = Math.min(9, 1.5 + 2.2 * Math.min(i, p.up.length - 1 - i));
      for (const [k, more] of [[i, .85], [i - 1, .45], [i + 1, .45]]) if (k >= 0 && k < p.up.length) p.up[k] = Math.min(p.up[k] + more * f.r / 2, Math.max(most, p.up[k]));
      return true;
    }
  };
  const look = () => {
    for (const e of document.querySelectorAll(LEDGES)) {
      const box = e.getBoundingClientRect(), n = Math.ceil(box.width / 4), p = piles.get(e);
      if (!n) { piles.delete(e); continue; }
      if (p && p.up.length === n) p.box = box; else piles.set(e, { box, up: new Float32Array(n) });
    }
    for (const e of piles.keys()) if (!e.isConnected) piles.delete(e);
  };
  const frame = now => {
    const dt = Math.min((now - last) / 1000 || 0, .05); last = now;
    look(); g.clearRect(0, 0, w, h);
    if (!on) melt = Math.max(0, melt - dt / 2.5);
    g.globalAlpha = melt;
    const many = Math.min(170, w * h / 6500);
    if (on && flakes.length < many && Math.random() < .5) flakes.push(flake(-6));
    g.lineWidth = 1; g.strokeStyle = 'rgb(70 100 140/.38)'; g.fillStyle = '#fff';
    for (let i = flakes.length; i--;) {
      const f = flakes[i], was = f.y;
      f.s += dt * 1.3; f.y += f.v * dt * (.6 + f.r / 4); f.x += Math.sin(f.s) * 14 * dt + 5 * dt;
      if (f.y > h + 6 || (on && Math.random() < .8 && land(f, was))) { if (on) flakes[i] = flake(-6); else flakes.splice(i, 1); continue; }
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.3); g.fill(); g.stroke();
    }
    for (const { box, up } of piles.values()) {
      if (box.bottom < 0 || box.top > h + 12) continue;
      g.beginPath(); g.moveTo(box.left, box.top + 1);
      up.forEach((u, i) => g.lineTo(Math.min(box.left + i * 4 + 2, box.right), box.top + 1 - u * melt));
      g.lineTo(box.right, box.top + 1); g.closePath(); g.fill(); g.stroke();
    }
    if (!on && !melt) { c.remove(); removeEventListener('resize', size); return; }
    raf = requestAnimationFrame(frame);
  };
  document.body.append(c); size(); addEventListener('resize', size); raf = requestAnimationFrame(frame);
  return { stop() { on = false; } };
}
const toggleSnow = () => { if (snow) { snow.stop(); snow = null; return false; } snow = snowing(); return true; };
const logo = $('.front:not(.lost) img');
if (logo) logo.addEventListener('click', toggleSnow);

/* ---- The robot, on its way somewhere ---- */
let rolling = false;
function robot() {
  if (rolling) return; rolling = true;
  const r = make('img', { src: '/images/play/roll.webp', alt: '', className: 'rolls' });
  document.body.append(r);
  const done = () => { r.remove(); rolling = false; };
  r.onerror = done;
  r.onload = () => {
    const far = innerWidth + r.offsetWidth + 20;
    const a = calm.matches ? r.animate([{ opacity: 0, transform: `translateX(${far / 2}px)` }, { opacity: 1, transform: `translateX(${far / 2}px)`, offset: .3 }, { opacity: 0, transform: `translateX(${far / 2}px)` }], 2500)
      : r.animate([{ transform: 'none' }, { transform: `translateX(${far * .5}px)`, offset: .42 }, { transform: `translateX(${far * .5}px) rotate(-7deg)`, offset: .5 }, { transform: `translateX(${far * .5}px)`, offset: .58 }, { transform: `translateX(${far}px)` }], { duration: 3200 + far, easing: 'ease-in-out' });
    a.onfinish = a.oncancel = done;
  };
}
const CODE = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' ');
let at = 0;

/* ---- The terminal ---- */
const PAGES = ['blog', 'desktop', 'download', 'play', 'progress', 'system'];
const FORTUNES = ['Every program has a bug. The robot jumps over them.', 'The mask is tied on with a string. Please don’t pull it.', 'Everyone is root here. Please behave.', 'A browser without JavaScript can’t see any of this. It isn’t sad about it.', 'There is no installer yet. There is a robot, though.', 'If it works in a virtual machine, it works somewhere.', 'Have you tried turning it off and leaving it off?'];
const FILES = { README: 'bryairBSD: a desktop operating system, built on FreeBSD.\nIt’s very early. Type "help" to see what works here.', LICENSE: '0BSD: use it, change it, sell it, and you don’t have to credit anyone.' };
const go = p => { say('Opening ' + p + ' ...'); setTimeout(() => { location.href = p; }, 250); };
const COMMANDS = {
  help: () => say('ls  cd  cat  uname  date  whoami  echo  fortune  clear  exit\nplay     two games\nsnow     start or stop the snow\nrobot    call the robot\nreboot   turn it off and on again'),
  ls: () => say('LICENSE  README  ' + PAGES.map(p => p + '/').join('  ')),
  cd: a => { const p = (a[0] || '').replace(/^\/+|\/+$/g, ''); if (!p || p === '~' || p === '..') go('/'); else if (PAGES.includes(p)) go('/' + p + '/'); else say('cd: ' + a[0] + ': No such file or directory'); },
  cat: a => say(!a[0] ? 'Meow.' : FILES[a[0]] || (PAGES.includes(a[0].replace(/\/$/, '')) ? 'cat: ' + a[0] + ': Is a directory' : 'cat: ' + a[0] + ': No such file or directory')),
  uname: a => say(a.length ? 'FreeBSD bryairBSD 16.0-CURRENT amd64' : 'FreeBSD'),
  date: () => say(new Date().toString()), whoami: () => say('root'), echo: a => say(a.join(' ')),
  fortune: () => say(FORTUNES[Math.random() * FORTUNES.length | 0]),
  snow: () => say(toggleSnow() ? 'It’s snowing. Type "snow" again to stop.' : 'It stops snowing.'),
  robot: () => { say('Here it comes.'); robot(); },
  play: () => go('/play/'), snake: () => go('/play/#snake'),
  clear: () => out.replaceChildren(), exit: () => close(),
  sudo: () => say('You’re already root.'), startx: () => say('There’s no X here. The desktop draws itself: cd desktop'),
  rm: a => say(a.some(x => /^-\w*r/.test(x)) ? 'rm: the robot is holding on to it' : 'rm: Read-only file system'),
  panic: () => screen(make('pre', { textContent: 'panic: mask string snapped\ncpuid = 0\nKDB: stack backtrace:\nwobble() at wobble+0x1f\nroll_over_floppy() at roll_over_floppy+0x404\nmain() at main+0x2a\n\nNot really. Press a key to go back.' })),
  reboot: () => { screen(make('img', { src: '/images/boot-menu.png', alt: 'The boot menu of bryairBSD' })); setTimeout(() => location.reload(), 2600); },
};
COMMANDS.open = COMMANDS.cd; COMMANDS.shutdown = COMMANDS.reboot;
let term, out, line, before; const past = []; let back = 0;
function say(text, cls = '') { out.append(make('div', { textContent: text, className: cls })); out.scrollTop = out.scrollHeight; }
function screen(what) {
  const s = make('div', { className: 'whole', tabIndex: -1 }, what); document.body.append(s); s.focus();
  const end = e => { e.preventDefault(); e.stopPropagation(); s.remove(); removeEventListener('keydown', end, true); if (term) line.focus(); };
  setTimeout(() => { addEventListener('keydown', end, true); s.addEventListener('click', end); }, 300);
}
function close() { if (!term) return; term.remove(); term = null; if (before && before.focus) before.focus(); }
function open() {
  if (term) { line.focus(); return; }
  before = document.activeElement; out = make('div', { className: 'out' }); out.setAttribute('role', 'log');
  line = make('input', { type: 'text', autocomplete: 'off', spellcheck: false, maxLength: 200 }); line.setAttribute('aria-label', 'Command'); line.setAttribute('autocapitalize', 'off');
  const x = make('button', { type: 'button', textContent: '×', onclick: close }); x.setAttribute('aria-label', 'Close the terminal');
  const form = make('form', {}, make('label', { textContent: 'root@bryairBSD:~ # ' }), line);
  form.onsubmit = e => {
    e.preventDefault(); const text = line.value.trim(); line.value = ''; say('root@bryairBSD:~ # ' + text, 'typed'); if (!text) return;
    past.push(text); back = past.length; const [name, ...a] = text.split(/\s+/);
    if (Object.hasOwn(COMMANDS, name)) COMMANDS[name](a); else say('sh: ' + name + ': not found');
  };
  line.onkeydown = e => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d && past.length) { e.preventDefault(); back = Math.max(0, Math.min(past.length, back + d)); line.value = past[back] || ''; } };
  term = make('div', { className: 'term' }, make('div', { className: 'bar' }, 'Terminal', x), out, form); term.setAttribute('role', 'dialog'); term.setAttribute('aria-label', 'Terminal');
  term.onkeydown = e => { if (e.key === 'Escape') close(); };
  out.onclick = () => { if (!String(getSelection())) line.focus(); };
  document.body.append(term); say('Welcome to bryairBSD. Type "help" for a list of commands.'); line.focus();
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || typing(e.target)) return;
  if (e.key === '`' || e.code === 'Backquote') { e.preventDefault(); open(); return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  at = k === CODE[at] ? at + 1 : k === CODE[0] ? (at === 2 ? 2 : 1) : 0;
  if (at === CODE.length) { at = 0; robot(); }
});
for (const b of document.querySelectorAll('[data-fun]')) { b.hidden = false; b.addEventListener('click', { terminal: open, snow: toggleSnow, robot }[b.dataset.fun]); }
})();
