import { $, all, esc, btn, icon, modal, download } from './ui.js';
const icons = [...'🐴🦊🐯🐼🐲🦉🐸🐙🦈🦁🐧🦄🐢🐳🦖🚀🏆💡🎲⚡'];
const colors = [
  '#5bd9ff',
  '#ffcd55',
  '#f695c4',
  '#90f4c5',
  '#c9a2ff',
  '#ff876e',
  '#52b9ef',
  '#c6e729',
  '#ffd3ac',
  '#91abea',
  '#ffc1f2',
  '#86ebef',
  '#f7ea83',
  '#bcf485',
  '#ef858f',
];
export const avatar = (t) =>
  '<span class="avatar" style="--c:' + t.color + '">' + t.avatar + '</span>';
export function createTeam(i) {
  return { name: 'Equipe ' + (i + 1), avatar: icons[i], color: colors[i], score: 0 };
}
export function editor(teams, min, max) {
  $('#teams').innerHTML =
    '<div class="heading"><h2>Equipes</h2><div class="row">' +
    btn('remove', 'sub', 'Remover equipe', 'square') +
    '<b>' +
    teams.length +
    '</b>' +
    btn('add', 'add', 'Adicionar equipe', 'square') +
    '</div></div><div class="team-list">' +
    teams
      .map(
        (t, i) =>
          '<div class="team-line"><button type="button" data-team="' +
          i +
          '" aria-label="Personalizar equipe ' +
          (i + 1) +
          '">' +
          avatar(t) +
          '</button><input required pattern=".*\\S.*" maxlength="23" autocomplete="off" data-name="' +
          i +
          '" aria-label="Nome da equipe ' +
          (i + 1) +
          '" value="' +
          esc(t.name) +
          '"></div>',
      )
      .join('') +
    '</div>';
  $('[data-do=remove]').disabled = teams.length <= min;
  $('[data-do=add]').disabled = teams.length >= max;
  all('[data-name]').forEach(
    (b) =>
      (b.oninput = () => {
        teams[b.dataset.name].name = b.value;
      }),
  );
  all('[data-team]').forEach(
    (b) =>
      (b.onclick = () => {
        const t = teams[+b.dataset.team];
        modal(
          'Personalizar equipe',
          '<p>Cor da equipe</p><div class="colors">' +
            colors
              .map(
                (c, j) =>
                  '<button aria-label="Cor ' +
                  (j + 1) +
                  '" data-color="' +
                  c +
                  '" style="--c:' +
                  c +
                  '">' +
                  (c === t.color ? '✓' : '') +
                  '</button>',
              )
              .join('') +
            '</div><p>Escolha o avatar</p><div class="icons">' +
            icons.map((x) => '<button>' + x + '</button>').join('') +
            '</div>',
        );
        all('.icons button').forEach(
          (e) =>
            (e.onclick = () => {
              t.avatar = e.textContent;
              editor(teams, min, max);
              $('dialog').close();
            }),
        );
        all('[data-color]').forEach(
          (e) =>
            (e.onclick = () => {
              const c = e.dataset.color,
                old = teams.find((u) => u.color === c);
              if (old) old.color = t.color;
              t.color = c;
              editor(teams, min, max);
              all('[data-color]').forEach((x) => (x.textContent = x === e ? '✓' : ''));
            }),
        );
      }),
  );
}
export function resize(teams, k, min, max) {
  if (k === 'remove' && teams.length > min) teams.pop();
  if (k === 'add' && teams.length < max) {
    let t = createTeam(teams.length);
    t.color = colors.find((c) => !teams.some((v) => v.color === c));
    teams.push(t);
  }
  editor(teams, min, max);
  if (k === 'add') $('.team-list').scrollTop = $('.team-list').scrollHeight;
}
export function finish(teams, projector = false) {
  const rows = [...teams].sort((a, b) => b.score - a.score),
    winners = rows.filter((t) => t.score === rows[0].score);
  return (
    '<section class="panel finish"><div class="tag">Placar final</div><h1>' +
    (winners.length === 1 ? 'Vitória de ' + esc(rows[0].name) + '!' : 'Empate em primeiro lugar!') +
    '</h1><div class="ranks">' +
    rows
      .map(
        (t, i) =>
          '<div><small>' +
          (rows.findIndex((u) => u.score === t.score) + 1) +
          'º</small>' +
          avatar(t) +
          esc(t.name) +
          '<b>' +
          t.score +
          ' pts</b></div>',
      )
      .join('') +
    '</div>' +
    (projector
      ? ''
      : '<div class="row">' +
        btn('new', 'reset', 'Nova partida', 'filled') +
        btn('csv', 'save', 'Exportar CSV') +
        '</div>') +
    '</section>'
  );
}
export function exportGame(name, teams, log) {
  const quote = (v) => {
    let s = String(v);
    if (typeof v === 'string' && /^[\s]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  download(
    name + '.csv',
    '\ufeff' +
      [['Equipe', 'Pontos'], ...teams.map((t) => [t.name, t.score]), [], ...log]
        .map((row) => row.map(quote).join(';'))
        .join('\r\n'),
  );
}
