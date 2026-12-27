import { test, expect } from "vitest";
import {
  initial,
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
