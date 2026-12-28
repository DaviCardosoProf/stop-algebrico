import { test, expect } from "vitest";
import {
  initial,
  restore,
  generate,
  solve,
  update,
  start,
  totals,
  csv,
  team,
} from "../src/game";
test("ordem e sinais", () => {
  expect(solve(["×", 2, ["+", "x", "y"]], -3, 2)).toEqual({
    text: "2(x + y)",
    sub: "2 × ((−3) + 2)",
    value: -2,
  });
  expect(solve(["²", "x"], -3, 2).value).toBe(9);
});
test("combinações e resultados naturais", () => {
  for (let i = 0; i < 1200; i++) {
    const rules = {
      ...initial,
      count: 6,
      level: 1 + (i % 3),
      variables: 1 + (i % 2),
      negative: i % 4 < 2,
      zero: i % 8 < 4,
      natural: i % 16 < 8,
    };
    const r = generate(rules, i);
    expect(new Set(r.items.map((q) => q.text)).size).toBe(6);
    if (rules.natural) expect(r.items.every((q) => q.value >= 0)).toBe(true);
    if (rules.variables === 2)
      expect(
        r.items.some((q) => q.text.includes("x") && q.text.includes("y")),
      ).toBe(true);
    expect(generate(rules, i)).toEqual(r);
  }
});
test("cronômetro, retomada, lançamento único e empates", () => {
  let g = start([team(0), team(1)], initial, 7, 200);
  g = update(g, "pause", 0, 10200);
  expect(g.left).toBe(80000);
  g = update(g, "resume", 0, 30100);
  expect(g.until).toBe(110100);
  g = update(g, "pause", 0, 110100);
  expect(g.phase).toBe("stop");
  g = update(update(g, "review"), "scores");
  g.hits = [3, 3];
  g = update(g, "finish");
  expect(totals(update(g, "finish"))).toEqual([30, 30]);
  expect(csv(g)).toContain("Raposas");
});
import { previous } from "../src/legacy";
test("migra uma correção sem contabilizar o lançamento duas vezes", () => {
  const board = {
    x: 1,
    y: null,
    items: [{ text: "x + 1", value: 2, sub: "1 + 1" }],
  };
  const match = previous({
    players: [{ name: "Azul" }],
    vars: 1,
    count: 1,
    clock: 0,
    level: 1,
    board,
    until: 0,
    left: 0,
    tally: [1],
    phase: "scores",
    log: [{ board, results: [["Azul", 1, 10]] }],
  })!;
  expect(totals(match)).toEqual([10]);
  expect(totals(update(match, "finish"))).toEqual([20]);
  expect(previous({})).toBeUndefined();
});

test("mantém as colunas e refaz as contas até o fim, mesmo com retomada", () => {
  for (let i = 0; i < 96; i++) {
    const rules = {
      ...initial,
      count: 6,
      rounds: [1, 5, 9, 20][Math.floor(i / 24)],
      level: 1 + (i % 3),
      variables: 1 + (Math.floor(i / 3) % 2),
      zero: !!(i & 1),
      negative: !!(i & 2),
      natural: i % 8 < 6,
    };
    let game = start([team(0)], rules, Math.imul(i, 19186233), 0, "ready");
    const columns = game.round.items.map((q) => q.text);
    const used = new Set();
    for (let j = 0; j < rules.rounds; j++) {
      if (j === 1) game = restore(JSON.parse(JSON.stringify(game)));
      if (game.phase === "ready") game = update(game, "draw");
      expect(game.phase).toBe("draw");
      expect(game.until).toBe(0);
      game = update(game, "play", 0, 7400);
      expect(game.until).toBe(97400);
      const { x, y, items } = game.round;
      expect(items.map((q) => q.text)).toEqual(columns);
      expect(items).toEqual(game.forms.map((f) => solve(f, x, y)));
      expect(!rules.natural || items.every((q) => q.value >= 0)).toBe(true);
      for (const value of rules.variables === 1 ? [x] : [x, y]) {
        expect(rules.negative || value >= 0).toBe(true);
        expect(rules.zero || value !== 0).toBe(true);
      }
      const key = rules.variables === 1 ? String(x) : x + "," + y;
      if (j < (rules.variables === 2 ? rules.rounds : 9))
        expect(used.has(key)).toBe(false);
      if (j > 0) {
        const prev = game.history[j - 1].round;
        expect(x === prev.x && (rules.variables === 1 || y === prev.y)).toBe(
          false,
        );
      }
      used.add(key);
      game = update(update(update(game, "stop"), "review"), "scores");
      game.hits = [2];
      game = update(game, "next", 123);
    }
    expect(game.phase).toBe("final");
    expect(game.history).toHaveLength(rules.rounds);
    expect(totals(update(game, "next"))).toEqual([rules.rounds * 20]);
  }
});
test("sorteio interrompido, relógio livre e encerramento antecipado", () => {
  let g = start([team(0)], { ...initial, seconds: 0 }, 467, 0, "draw");
  const round = g.round;
  g = update(g, "pause");
  expect(g.phase).toBe("ready");
  g = update(update(g, "draw"), "play");
  expect(g.until).toBe(0);
  expect(g.round).toEqual(round);
  g = update(update(update(g, "stop"), "review"), "scores");
  g.hits = [3];
  g = update(g, "finish");
  expect(g.history).toHaveLength(1);
  expect(totals(g)).toEqual([30]);
  expect(() => start([team(0)], { ...initial, rounds: 0 }, 78)).toThrow();
});

test("a versão anterior conserva o quadro em curso ao recuperar a partida", () => {
  const g = start(
    [team(0)],
    { ...initial, natural: false, variables: 2 },
    4632,
    0,
    "ready",
  );
  const old = JSON.parse(JSON.stringify(g));
  delete old.forms;
  delete old.rules.rounds;
  const recovered = restore(old);
  expect(recovered.forms).toEqual(g.forms);
  expect(recovered.rules.rounds).toBe(initial.rounds);
  expect(restore({ ...old, phase: "draw" }).phase).toBe("ready");
});

test("seis expressões intermediárias com valores negativos e resultados naturais", () => {
  const rules = {
    ...initial,
    count: 6,
    level: 2,
    rounds: 9,
    negative: true,
    natural: true,
  };
  const game = start([team(0)], rules, 649085104);
  expect(game.forms).toHaveLength(6);
  expect(game.round.x).toBeLessThan(0);
  expect(game.round.items.every((q) => q.value >= 0)).toBe(true);
});
