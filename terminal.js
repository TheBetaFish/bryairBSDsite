// SPDX-License-Identifier: 0BSD
// A small terminal, opened with the ` key. The site works without it.
(() => {
'use strict';
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const typing = t => t.closest && t.closest('input,textarea,select,[contenteditable]');

const PAGES = ['blog', 'desktop', 'download', 'progress', 'system'];
const FORTUNES = ['Every program has a bug. This one has a robot, too.', 'The mask is tied on with a string. Please don’t pull it.', 'Everyone is root here. Please behave.', 'A browser without JavaScript can’t see any of this. It isn’t sad about it.', 'There is no installer yet. There is a robot, though.', 'If it works in a virtual machine, it works somewhere.', 'Have you tried turning it off and leaving it off?'];
const FILES = { README: 'bryairBSD: a desktop operating system, built on FreeBSD.\nIt’s very early. Type "help" to see what works here.', LICENSE: '0BSD: use it, change it, sell it, and you don’t have to credit anyone.' };
const go = p => { say('Opening ' + p + ' ...'); setTimeout(() => { location.href = p; }, 250); };
const COMMANDS = {
  help: () => say('ls  cd  cat  uname  date  whoami  echo  fortune  clear  exit\nreboot   turn it off and on again'),
  ls: () => say('LICENSE  README  ' + PAGES.map(p => p + '/').join('  ')),
  cd: a => { const p = (a[0] || '').replace(/^\/+|\/+$/g, ''); if (!p || p === '~' || p === '..') go('/'); else if (PAGES.includes(p)) go('/' + p + '/'); else say('cd: ' + a[0] + ': No such file or directory'); },
  cat: a => say(!a[0] ? 'Meow.' : FILES[a[0]] || (PAGES.includes(a[0].replace(/\/$/, '')) ? 'cat: ' + a[0] + ': Is a directory' : 'cat: ' + a[0] + ': No such file or directory')),
  uname: a => say(a.length ? 'FreeBSD bryairBSD 16.0-CURRENT amd64' : 'FreeBSD'),
  date: () => say(new Date().toString()), whoami: () => say('root'), echo: a => say(a.join(' ')),
  fortune: () => say(FORTUNES[Math.random() * FORTUNES.length | 0]),
  clear: () => out.replaceChildren(), exit: () => close(),
  sudo: () => say('You’re already root.'), startx: () => say('There’s no X here. The desktop draws itself: cd desktop'),
  rm: a => say(a.some(x => /^-\w*r/.test(x)) ? 'rm: the robot is holding on to it' : 'rm: Read-only file system'),
  panic: () => screen(make('pre', { textContent: 'panic: mask string snapped\ncpuid = 0\nKDB: stack backtrace:\nwobble() at wobble+0x1f\nroll_over_floppy() at roll_over_floppy+0x404\nmain() at main+0x2a\n\nNot really. Press a key to go back.' })),
  reboot: () => { screen(make('img', { src: '/images/boot-loader.webp', alt: 'The boot menu of bryairBSD' })); setTimeout(() => location.reload(), 2600); },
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
  if (e.key === '`' || e.code === 'Backquote') { e.preventDefault(); open(); }
});
})();
