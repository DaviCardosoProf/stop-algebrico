export type Rules = {
  level: number;
  variables: number;
  count: number;
  rounds: number;
  seconds: number;
  negative: boolean;
  zero: boolean;
  natural: boolean;
};
export const initial: Rules = {
  level: 1,
  variables: 1,
  count: 4,
  rounds: 5,
  seconds: 90,
  negative: false,
  zero: false,
  natural: true,
};
export const levels = ["Básico", "Intermediário", "Avançado"];
export const colors = [
  "#53bcff",
  "#ff736d",
  "#51eca9",
  "#ffa54e",
  "#cc91ff",
  "#ff89cc",
  "#52e6ff",
  "#ffdd42",
  "#b6ed54",
  "#f5f8ff",
];
export const colorNames = [
  "Azul",
  "Vermelha",
  "Verde",
  "Laranja",
  "Roxa",
  "Rosa",
  "Ciano",
  "Amarela",
  "Lima",
  "Branca",
];
export const names = [
  "Raposas",
  "Pandas",
  "Sapos",
  "Tigres",
  "Baleias",
  "Corujas",
  "Dragões",
  "Leões",
  "Polvos",
  "Pinguins",
  "Tubarões",
  "Coalas",
  "Macacos",
  "Tartarugas",
  "Abelhas",
  "Coelhos",
  "Panteras",
  "Araras",
  "Cães",
  "Capivaras",
];
export const portraits = names;
export type Team = { name: string; icon: number; color?: number };
export function teamColor(t: Team) {
  return t.color ?? [3, 0, 2, 7, 4, 5, 8, 1, 6, 9][t.icon % 10] ?? 0;
}
export function team(i: number): Team {
  return { icon: i, name: names[i] };
}
type Node = "x" | "y" | number | ["+" | "−" | "×", Node, Node] | ["²", Node];
const plus = (x: Node, y: Node): Node => ["+", x, y],
  minus = (x: Node, y: Node): Node => ["−", x, y],
  times = (x: Node, y: Node): Node => ["×", x, y],
  sq = (x: Node): Node => ["²", x];
export function solve(expr: Node, x: number, y: number) {
  function visit(
    n: Node,
    prec = 0,
  ): { text: string; sub: string; value: number } {
    if (!Array.isArray(n)) {
      const value = n === "x" ? x : n === "y" ? y : n;
      return {
        text: String(n),
        sub: value < 0 ? "(−" + Math.abs(value) + ")" : String(value),
        value,
      };
    }
    const [op, l, r] = n,
      p = op === "²" ? 3 : op === "×" ? 2 : 1,
      par = (s: string) => (p < prec ? "(" + s + ")" : s);
    const a = visit(l, p);
    if (op === "²")
      return {
        text: par(a.text + "²"),
        sub: par(a.sub + "²"),
        value: a.value * a.value,
      };
    const b = visit(r, p + (op === "−" ? 1 : 0)),
      join = " " + op + " ";
    const implicit =
      op === "×" && typeof l === "number" && typeof r !== "number";
    return {
      text: par(a.text + (implicit ? "" : join) + b.text),
      sub: par(a.sub + join + b.sub),
      value:
        op === "+"
          ? a.value + b.value
          : op === "−"
            ? a.value - b.value
            : a.value * b.value,
    };
  }
  return visit(expr);
}
export const maxRounds = 20;
type Values = { x: number; y: number };
export type Round = Values & {
  items: ReturnType<typeof solve>[];
  seed: number;
};

export function possibleValues(r: Rules) {
  return Array.from({ length: 19 }, (_, i) => i - 9).filter((n) =>
    n === 0 ? r.zero : n > 0 || r.negative,
  );
}
function options(r: Rules): Values[] {
  const digits = possibleValues(r);
  return digits.flatMap((x) =>
    (r.variables === 2 ? digits : [0]).map((y) => ({ x, y })),
  );
}

function evaluate(forms: Node[], { x, y }: Values, seed: number): Round {
  return { x, y, seed, items: forms.map((form) => solve(form, x, y)) };
}

// Guarde as árvores, inclusive os coeficientes. A ordem define as colunas A–F.
function board(r: Rules, seed: number, legacy = false) {
  let state = seed >>> 0;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const roll = () =>
    (r.zero ? Math.floor(random() * 10) : 1 + Math.floor(random() * 9)) *
    (r.negative && random() < 0.5 ? -1 : 1);
  const x = roll(),
    y = roll(),
    pair = r.variables === 2,
    forms: Node[] = [];
  if (pair) {
    forms.push(
      plus("x", "y"),
      minus("x", "y"),
      minus("y", "x"),
      times("x", "y"),
    );
    if (r.level >= 2)
      forms.push(
        plus(times(2, "x"), "y"),
        times(2, plus("x", "y")),
        minus(times(3, "y"), "x"),
      );
    if (r.level === 3) forms.push(sq(minus("x", "y")), minus(sq("x"), sq("y")));
  }
  for (const v of (pair ? ["x", "y"] : ["x"]) as ("x" | "y")[]) {
    for (let n = 2; n <= 9; n++) {
      let k = 2 + Math.floor(random() * 6);
      if (r.level === 1)
        forms.push(plus(v, n), minus(n, v), minus(v, n), times(n, v));
      if (r.level === 2)
        forms.push(
          plus(times(n, v), k),
          times(n, minus(v, k)),
          minus(k, times(n, v)),
          times(n, plus(v, k)),
        );
      // Com entradas negativas e saídas naturais, mantenha também formas
      // válidas em todo o intervalo de −9 a 9, mesmo em partidas longas.
      if (!legacy && r.level === 2 && r.negative && r.natural)
        forms.push(times(n, minus(9, v)), times(n, plus(v, 9)));
      if (r.level === 3)
        forms.push(
          sq(plus(v, n)),
          minus(sq(v), n),
          times(n, sq(v)),
          plus(sq(v), k),
          minus(n, sq(v)),
          times(minus(v, n), plus(v, k)),
        );
    }
  }
  let candidates = forms
    .map((form) => ({ form, ...solve(form, x, y) }))
    .filter((q) => !r.natural || q.value >= 0);
  const chosen: Node[] = [];
  // Evita combinações como x−5 e 5−x que travariam x em um único valor.
  let allowed = options(r);
  const distinct = legacy ? 1 : Math.min(r.rounds, pair ? allowed.length : 9);
  while (chosen.length < r.count) {
    const both = candidates.filter(
      (q) => q.text.includes("x") && q.text.includes("y"),
    );
    const pool = !chosen.length && both.length ? both : candidates;
    if (!pool.length) throw Error("Poucas expressões disponíveis");
    const q = pool[Math.floor(random() * pool.length)];
    candidates = candidates.filter((v) => v.text !== q.text);
    if (r.natural && !legacy) {
      const valid = allowed.filter((v) => solve(q.form, v.x, v.y).value >= 0);
      if (valid.length < distinct) continue;
      if (
        pair &&
        distinct > 1 &&
        (!valid.some((v) => v.x !== x) || !valid.some((v) => v.y !== y))
      )
        continue;
      allowed = valid;
    }
    chosen.push(q.form);
  }
  return {
    forms: chosen,
    round: evaluate(chosen, { x: x || 0, y: pair ? y || 0 : 0 }, seed),
  };
}
export function generate(r: Rules, seed: number) {
  return board(r, seed).round;
}

function drawValues(g: Game, seed: number): Round {
  const { forms, rules } = g;
  const pair = rules.variables === 2;
  const valid = options(rules).filter(
    (v) => !rules.natural || forms.every((f) => solve(f, v.x, v.y).value >= 0),
  );
  const same = (a: Values, b: Values) => a.x === b.x && (!pair || a.y === b.y);
  // Esgote as opções sem reposição. Na virada do ciclo, evite repetir a última.
  const cycle = (g.history.length + 1) % valid.length;
  const used = cycle
    ? [...g.history.map((h) => h.round), g.round].slice(-cycle)
    : [];
  const unused = valid.filter((v) => !used.some((old) => same(v, old)));
  const pool = unused.filter((v) => !same(v, g.round));
  const changed = pool.filter(
    (v) => v.x !== g.round.x && (!pair || v.y !== g.round.y),
  );
  const choices = changed.length ? changed : pool;
  const values =
    choices[Math.floor(((seed >>> 0) / 4294967296) * choices.length)] ??
    valid[0];
  return evaluate(forms, values, seed);
}
export type Phase =
  "ready" | "draw" | "play" | "paused" | "stop" | "review" | "scores" | "final";
export type Game = {
  version: 2;
  rules: Rules;
  forms: Node[];
  teams: Team[];
  round: Round;
  phase: Phase;
  until: number;
  left: number;
  hits: number[];
  history: { round: Round; hits: number[] }[];
};
export function start(
  teams: Team[],
  rules: Rules,
  seed: number,
  now = Date.now(),
  phase: "ready" | "draw" | "play" = "play",
): Game {
  if (
    !Number.isInteger(rules.rounds) ||
    rules.rounds < 1 ||
    rules.rounds > maxRounds
  )
    throw Error("Quantidade de rodadas inválida");
  const { forms, round } = board(rules, seed);
  const left = rules.seconds * 1000;
  return {
    version: 2,
    teams,
    rules,
    phase,
    forms,
    round,
    until: phase === "play" && left ? now + left : 0,
    left,
    hits: teams.map(() => 0),
    history: [],
  };
}
// Versões antigas não guardavam as árvores. Só recupere uma receita
// se ela reconstruir exatamente o quadro já exibido à turma.
export function restore(g: Game): Game {
  const saved = { ...g };
  if (!saved.forms) {
    const { forms, round } = board(g.rules, g.round.seed, true);
    const matches =
      round.items.length === g.round.items.length &&
      round.items.every((q, i) => q.text === g.round.items[i].text);
    saved.forms = matches ? forms : [];
    saved.rules = {
      ...g.rules,
      rounds: Math.max(g.history.length + 1, initial.rounds),
    };
  }
  if (!saved.forms.length)
    saved.rules = { ...saved.rules, rounds: g.history.length + 1 };
  if (saved.phase === "draw") saved.phase = "ready";
  return saved.phase === "play" ? update(saved, "pause") : saved;
}
export type Event =
  | "draw"
  | "play"
  | "pause"
  | "resume"
  | "stop"
  | "review"
  | "scores"
  | "next"
  | "finish";
export function update(g: Game, e: Event, seed = 0, now = Date.now()): Game {
  if (g.phase === "ready" && e === "draw") return { ...g, phase: "draw" };
  if (g.phase === "draw" && e === "play")
    return { ...g, phase: "play", until: g.left ? now + g.left : 0 };
  if (g.phase === "draw" && e === "pause") return { ...g, phase: "ready" };
  const left = g.until ? Math.max(0, g.until - now) : g.left;
  if (g.phase === "play" && (e === "pause" || e === "stop"))
    return {
      ...g,
      left,
      until: 0,
      phase: e === "stop" || (!!g.until && !left) ? "stop" : "paused",
    };
  if (g.phase === "paused" && e === "resume")
    return { ...g, until: g.left ? now + g.left : 0, phase: "play" };
  if ((g.phase === "stop" || g.phase === "scores") && e === "review")
    return { ...g, phase: "review" };
  if (g.phase === "review" && e === "scores") return { ...g, phase: "scores" };
  if (g.phase === "scores" && (e === "next" || e === "finish")) {
    const history = [...g.history, { round: g.round, hits: [...g.hits] }];
    if (e === "finish" || history.length >= g.rules.rounds || !g.forms.length)
      return { ...g, phase: "final", history };
    return {
      ...g,
      history,
      round: drawValues(g, seed),
      phase: "draw",
      until: 0,
      left: g.rules.seconds * 1000,
      hits: g.teams.map(() => 0),
    };
  }
  if (e === "finish" && g.phase !== "final")
    return { ...g, phase: "final", until: 0 };
  return g;
}
export function totals(g: Game) {
  return g.teams.map((_, i) =>
    g.history.reduce((s, h) => s + h.hits[i] * 10, 0),
  );
}
export function csv(g: Game) {
  const header = [
    "Rodada",
    "Equipe",
    "Acertos",
    "Pontos",
    "x",
    "y",
    "Expressões e respostas",
  ];
  const rows = g.history.flatMap((r, i) =>
    g.teams.map((t, j) => [
      i + 1,
      /^[\s]*[=+@-]/.test(t.name) ? "'" + t.name : t.name,
      r.hits[j],
      r.hits[j] * 10,
      r.round.x,
      g.rules.variables === 2 ? r.round.y : "",
      r.round.items.map((q) => q.text + " = " + q.value).join(" | "),
    ]),
  );
  return (
    "\uFEFF" +
    [
      header,
      ...rows,
      [],
      ["Equipe", "Total"],
      ...g.teams.map((t, i) => [
        /^[\s]*[=+@-]/.test(t.name) ? "'" + t.name : t.name,
        totals(g)[i],
      ]),
    ]
      .map((r) =>
        r.map((c) => '"' + String(c).replaceAll('"', '""') + '"').join(";"),
      )
      .join("\r\n")
  );
}
