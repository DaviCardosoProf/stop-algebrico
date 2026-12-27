export const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  esc = (v) =>
    String(v).replace(
      /[&<>"']/g,
      (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s],
    );
const symbols = {
  play: 'M6 4v16l14-8Z',
  next: 'm5 5 10 7-10 7zM19 5v14',
  pause: 'M8 5v14m8-14v14',
  screen: 'M2 4h20v13H2zM12 17v4m-5 0h10',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  x: 'M6 6l12 12M6 18 18 6',
  add: 'M5 12h14M12 5v14',
  sub: 'M5 12h14',
  back: 'M19 12H4m7-7-7 7 7 7',
  time: 'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 1h6m-3 7v5l4 2',
  reset: 'M3 10a9 9 0 1 1 1 7M3 4v6h6',
  save: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  folder: 'M3 6V4h6l3 3h9v12H3zm0 4h18',
  cards: 'M8 4h12v16H8zM5 6l-3 1 2 13 1-.3M14 8v8m-4-4h8',
  users:
    'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 21a7 7 0 0 1 14 0M4 6a3 3 0 0 0 0 6m16-6a3 3 0 0 1 0 6',
  megaphone: 'M3 9h5l12-5v16L8 15H3zM8 9v6l2 6H6l-2-6',
  star: 'm12 2 3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z',
  erase: 'm3 14 10-11 8 7-10 11H9zm5-5 8 7m-6 5h12',
  pen: 'M3 21l2-6L17 3l4 4L9 19zM14 6l4 4',
  move: 'M2 12h20M12 2v20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
  block: 'M3 3h18v18H3zM3 12h18M12 3v18',
  shuffle: 'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3l3-3m6-7 3-2h3m-3-3 3 3-3 3',
  undo: 'M4 11a9 9 0 1 1 3 8M4 4v7h7',
  redo: 'M20 11a9 9 0 1 0-3 8m-4-8h7V4',
  sound: 'M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6',
  eye: 'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
};
export const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="' +
  (k === 'play' ? 'currentColor' : 'none') +
  '"><path d="' +
  symbols[k] +
  '"/></svg>';
export const btn = (id, k, label, cls = '') =>
  '<button type="button" class="btn ' +
  cls +
  '" data-do="' +
  id +
  '" title="' +
  esc(label) +
  '" aria-label="' +
  esc(label) +
  '">' +
  (k ? icon(k) : '') +
  (cls.includes('square') ? '' : '<span>' + esc(label) + '</span>') +
  '</button>';
export function header(home, title, tools) {
  $('header').innerHTML =
    '<a href="https://davicardosoprof.github.io/' +
    home +
    '/" class="brand" title="Voltar à apresentação"><svg class="dc" viewBox="0 0 74 42" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M1 1h18c12.5 0 22 8.2 22 20S31.5 41 19 41H1zM12.6 11.7v18.6h6.2c6.3 0 10.1-3.4 10.1-9.3s-3.8-9.3-10.1-9.3z"/><path d="M73 8.5 64.6 16C58.5 7.7 46 11.5 46 21s12.5 13.3 18.6 5L73 33.5C61 49.6 34 41 34 21S61-7.6 73 8.5Z"/></svg><span>' +
    title +
    '</span></a><div class="tools">' +
    tools +
    btn('full', 'full', 'Tela cheia', 'square') +
    '</div>';
}
export function modal(title, content, label = '', ok = null) {
  const d = $('dialog');
  d.innerHTML =
    '<div class="heading"><h2 id="dialog-title">' +
    esc(title) +
    '</h2>' +
    btn('close', 'x', 'Fechar', 'square') +
    '</div><div class="content">' +
    content +
    '</div>' +
    (ok
      ? '<div class="row">' +
        btn('close', '', 'Cancelar') +
        btn('accept', '', label, 'filled') +
        '</div>'
      : '');
  if (ok)
    d.querySelector('[data-do=accept]').onclick = () => {
      d.close();
      ok();
    };
  d.showModal();
}
let notifyTimer;
export function notice(s) {
  const n = $('.notice');
  n.textContent = s;
  n.hidden = false;
  clearTimeout(notifyTimer);
  notifyTimer = setTimeout(() => (n.hidden = true), 3600);
}
export function actions(fn) {
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-do]');
    if (!b || b.disabled) return;
    const id = b.dataset.do;
    if (id === 'close') return $('dialog').close();
    if (id === 'accept') return;
    if (id === 'full') {
      try {
        document.fullscreenElement
          ? await document.exitFullscreen()
          : await document.documentElement.requestFullscreen();
      } catch {
        notice('Use o modo de tela cheia do navegador.');
      }
      return;
    }
    fn(id, b);
  });
}
export function download(name, body, type = 'text/csv;charset=utf-8') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export const storage = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch {
      return null;
    }
  },
  set(k, value) {
    try {
      localStorage.setItem(k, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};
export function mix(a) {
  const z = [...a];
  for (let i = z.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [z[i], z[j]] = [z[j], z[i]];
  }
  return z;
}
export const time = (ms) =>
  String(Math.floor(Math.ceil(ms / 1000) / 60)).padStart(2, '0') +
  ':' +
  String(Math.ceil(ms / 1000) % 60).padStart(2, '0');
let audio;
export function beep(f = 660) {
  try {
    audio ??= new AudioContext();
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = f;
    g.gain.value = 0.05;
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.18);
    o.connect(g);
    g.connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.2);
  } catch {}
}
