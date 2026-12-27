export type Rules = {
  level: number;
  variables: number;
  count: number;
  seconds: number;
  negative: boolean;
  zero: boolean;
  natural: boolean;
};
export const initial: Rules = {
  level: 1,
  variables: 1,
  count: 4,
  seconds: 90,
  negative: false,
  zero: false,
  natural: true,
};
export const levels = ["Básico", "Intermediário", "Avançado"];
export const mascots = [..."🦊🐼🐸🐯🐳🦉🐲🦁🐙🐧🦈🐨🐵🐢🐝"];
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
];
export type Team = { name: string; icon: number };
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
export function generate(r: Rules, seed: number) {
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
    .map((n) => solve(n, x, y))
    .filter((q) => !r.natural || q.value >= 0);
  const items: ReturnType<typeof solve>[] = [];
  while (items.length < r.count) {
    const both = candidates.filter(
      (q) => q.text.includes("x") && q.text.includes("y"),
    );
    const pool = !items.length && both.length ? both : candidates;
    if (!pool.length) throw Error("Poucas expressões disponíveis");
    const q = pool[Math.floor(random() * pool.length)];
    items.push(q);
    candidates = candidates.filter((v) => v.text !== q.text);
  }
  return { x, y, items, seed };
}
export type Round = ReturnType<typeof generate>;
export type Phase = "play" | "paused" | "stop" | "review" | "scores" | "final";
export type Game = {
  version: 2;
  rules: Rules;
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
): Game {
  const left = rules.seconds * 1000;
  return {
    version: 2,
    teams,
    rules,
    phase: "play",
    round: generate(rules, seed),
    until: left ? now + left : 0,
    left,
    hits: teams.map(() => 0),
    history: [],
  };
}
export type Event =
  "pause" | "resume" | "stop" | "review" | "scores" | "next" | "finish";
export function update(g: Game, e: Event, seed = 0, now = Date.now()): Game {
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
    return e === "next"
      ? { ...start(g.teams, g.rules, seed, now), history }
      : { ...g, phase: "final", history };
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
