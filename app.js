import {
  $,
  all,
  esc,
  icon,
  btn,
  header,
  modal,
  notice,
  actions,
  storage,
  time,
  beep,
} from './ui.js';
import { avatar, createTeam, editor, resize, finish, exportGame } from './teams.js';
import { createRound } from './algebra.js';
const slug = 'stop-algebrico',
  key = slug + '-v1',
  main = $('main');
let teams = [createTeam(0), createTeam(1)],
  g = null,
  sound = storage.get(slug + '-som') ?? true;
function bar() {
  header(
    slug,
    'Stop Algébrico',
    btn('sound', sound ? 'sound' : 'mute', sound ? 'Desligar som' : 'Ligar som', 'square') +
      btn('help', 'help', 'Como jogar', 'square'),
  );
}
function setup() {
  g = null;
  bar();
  main.innerHTML =
    '<section class="intro"><div class="copy"><div class="poster" aria-hidden="true"></div><div class="word"><div class="tag">Jogo em equipes</div><h1>Stop<em>Algébrico</em></h1></div><div class="facts"><span>' +
    icon('pen') +
    'Papel e lápis</span><span>' +
    icon('users') +
    'Até 15 equipes</span><span>' +
    icon('star') +
    '3 níveis</span></div></div><form class="panel" id="config"><div id="teams"></div><div class="fields"><label class="field">Variáveis<select id="vars"><option value="1">Apenas x</option><option value="2">x e y</option></select></label><label class="field">Nível<select id="level"><option value="1">Básico</option><option value="2">Intermediário</option><option value="3">Avançado</option></select></label><label class="field">Expressões<select id="count">' +
    [1, 2, 3, 4, 5, 6]
      .map((n) => '<option ' + (n === 4 ? 'selected' : '') + '>' + n + '</option>')
      .join('') +
    '</select></label><label class="field">Tempo (segundos)<input type="number" required min="0" max="3600" value="90" id="seconds"></label></div><div class="between opts"><label><input type="checkbox" id="negative"> Sortear negativos</label><small>0 = sem limite</small></div><button class="btn filled submit big" id="begin">' +
    icon('shuffle') +
    'Sortear rodada</button>' +
    (storage.get(key) ? btn('resume', 'reset', 'Retomar partida', 'submit') : '') +
    '</form></section>';
  editor(teams, 1, 15);
  $('#config').onsubmit = (e) => {
    e.preventDefault();
    const players = teams.map((t) => ({ ...t, name: t.name.trim(), score: 0 }));
    if (new Set(players.map((t) => t.name.toLowerCase())).size !== players.length)
      return notice('Escolha nomes diferentes para as equipes.');
    const begin = () => {
      g = {
        players,
        vars: +$('#vars').value,
        level: +$('#level').value,
        count: +$('#count').value,
        negative: $('#negative').checked,
        clock: +$('#seconds').value * 1000,
        round: 0,
        log: [],
      };
      start();
    };
    if (storage.get(key))
      modal('Iniciar outra partida?', '<p>A partida salva será substituída.</p>', 'Iniciar', begin);
    else begin();
  };
}
function start() {
  g.round++;
  g.board = createRound(g);
  g.phase = 'play';
  g.tally = g.players.map(() => 0);
  g.left = g.clock;
  g.until = g.clock ? Date.now() + g.clock : 0;
  paint();
}
function rest() {
  return g.until ? Math.max(0, g.until - Date.now()) : g.left;
}
function freeze(phase) {
  g.left = rest();
  g.until = 0;
  g.phase = phase;
  paint();
}
function stop() {
  if (g.phase === 'play') {
    freeze('stop');
    if (sound) beep(370);
  }
}
function toggle() {
  if (g.phase === 'play') freeze('paused');
  else if (g.phase === 'paused') {
    g.until = g.clock ? Date.now() + g.left : 0;
    g.phase = 'play';
    paint();
  }
}
function update() {
  if (!g || g.phase === 'end') return;
  const ms = rest();
  $('#counter').textContent = g.clock ? time(ms) : '∞';
  $('.progress i').style.width = (g.clock ? (ms / g.clock) * 100 : 100) + '%';
  $('.clock').classList.toggle('urgent', !!g.clock && ms <= 5000);
  if (g.clock && !ms && g.phase === 'play') stop();
}
function score() {
  const prev = g.players.map((p) => p.score);
  g.players.forEach((p, i) => {
    p.score += g.tally[i] * 10;
  });
  g.log.push({
    round: g.round,
    board: g.board,
    results: g.players.map((p, i) => [p.name, g.tally[i], p.score - prev[i]]),
  });
}
function paint() {
  storage.set(key, g);
  if (g.phase === 'end') {
    main.innerHTML = finish(g.players);
    return;
  }
  const { x, y, items } = g.board,
    reveal = g.phase === 'scores',
    paused = g.phase === 'paused',
    running = g.phase === 'play';
  main.innerHTML =
    '<section class="stage"><div class="between"><div class="tag">Rodada ' +
    g.round +
    ' · ' +
    ['', 'Básico', 'Intermediário', 'Avançado'][g.level] +
    '</div><div class="clock">' +
    icon('time') +
    '<span id="counter"></span></div></div><div class="progress"><i></i></div>' +
    (paused
      ? '<h1>Rodada pausada</h1>'
      : '<div class="values"><strong>x = ' +
        x +
        '</strong>' +
        (y !== null ? '<strong>y = ' + y + '</strong>' : '') +
        '</div><div class="expressions">' +
        items
          .map(
            (q, i) =>
              '<article><small>' +
              'ABCDEF'[i] +
              '</small><b>' +
              esc(q.text) +
              '</b>' +
              (reveal ? '<span>' + q.sub + '</span><strong>= ' + q.value + '</strong>' : '') +
              '</article>',
          )
          .join('') +
        '</div>') +
    (reveal
      ? '<div class="score-panel panel"><div class="heading"><h2>Acertos por equipe</h2><small>10 pontos por acerto</small></div>' +
        g.players
          .map(
            (t, i) =>
              '<div class="line">' +
              avatar(t) +
              '<b>' +
              esc(t.name) +
              '</b><div class="row">' +
              btn('less' + i, 'sub', 'Remover acerto de ' + t.name, 'square') +
              '<span id="n' +
              i +
              '"></span>' +
              btn('more' + i, 'add', 'Adicionar acerto de ' + t.name, 'square') +
              '</div><strong id="p' +
              i +
              '"></strong></div>',
          )
          .join('') +
        '</div>'
      : '') +
    '<div class="row commands">' +
    btn('end', '', 'Encerrar') +
    (running || paused
      ? btn('pause', paused ? 'play' : 'pause', paused ? 'Retomar' : 'Pausar')
      : '') +
    (running
      ? btn('stop', 'time', 'STOP!', 'big halt')
      : reveal
        ? btn('next', 'shuffle', 'Próxima rodada', 'big filled')
        : paused
          ? ''
          : btn('show', 'eye', 'Ver gabarito', 'big filled')) +
    '</div></section>';
  if (reveal) g.players.forEach((t, i) => tally(i, 0));
  update();
}
function tally(i, d) {
  if (g.phase !== 'scores') return;
  g.tally[i] = Math.min(g.count, Math.max(0, g.tally[i] + d));
  const n = g.tally[i];
  $('#n' + i).textContent = n + ' / ' + g.count;
  $('#p' + i).textContent = g.players[i].score + n * 10 + ' pts';
  $('[data-do=less' + i + ']').disabled = n === 0;
  $('[data-do=more' + i + ']').disabled = n === g.count;
  if (d) storage.set(key, g);
}
function dispatch(id) {
  if (id === 'add' || id === 'remove') return resize(teams, id, 1, 15);
  if (id === 'sound') {
    sound = !sound;
    storage.set(slug + '-som', sound);
    bar();
    if (sound) beep();
    return;
  }
  if (id === 'resume') {
    g = storage.get(key);
    if (g.phase === 'play') freeze('paused');
    else paint();
    return;
  }
  if (id === 'help')
    return modal(
      'Como jogar',
      '<p>Separe papel e lápis. Cada equipe substitui as letras pelos valores sorteados e anota os resultados na ordem das expressões.</p><p>Quando uma equipe disser “STOP!”, pressione o botão laranja ou a barra de espaço. O tempo também para ao chegar a zero.</p><p>Abra o gabarito e registre os acertos de cada grupo. Cada resposta correta vale 10 pontos. Você escolhe quando encerrar.</p><p>O nível básico usa operações simples. O intermediário combina operações e o avançado inclui potências.</p>',
    );
  if (!g) return;
  if (id === 'pause') toggle();
  if (id === 'stop') stop();
  if (id === 'show') {
    g.phase = 'scores';
    paint();
  }
  if (id.startsWith('more') || id.startsWith('less'))
    tally(+id.slice(4), id.startsWith('more') ? 1 : -1);
  if (id === 'next') {
    score();
    start();
    window.scrollTo(0, 0);
  }
  if (id === 'end') {
    if (g.phase === 'play') freeze('paused');
    modal(
      'Encerrar partida?',
      '<p>' +
        (g.phase === 'scores'
          ? 'Os acertos marcados nesta rodada vão entrar no placar.'
          : 'Esta rodada ainda não foi corrigida e ficará fora do placar.') +
        '</p>',
      'Ver resultado',
      () => {
        if (g.phase === 'scores') score();
        g.phase = 'end';
        paint();
      },
    );
  }
  if (id === 'new') {
    storage.set(key, null);
    setup();
  }
  if (id === 'csv')
    exportGame(slug, g.players, [
      ['Rodada', 'x', 'y', 'Expressões e resultados', 'Equipe', 'Acertos', 'Pontos'],
      ...g.log.flatMap((r) =>
        r.results.map((row) => [
          r.round,
          r.board.x,
          r.board.y ?? '',
          r.board.items.map((t) => t.text + ' = ' + t.value).join(' | '),
          ...row,
        ]),
      ),
    ]);
}
setup();
actions(dispatch);
addEventListener('keydown', (e) => {
  if (g?.phase === 'play' && e.code === 'Space' && !$('dialog').open && !e.repeat) {
    e.preventDefault();
    stop();
  }
});
addEventListener('pagehide', () => {
  if (g?.phase === 'play') freeze('paused');
});
setInterval(update, 200);
