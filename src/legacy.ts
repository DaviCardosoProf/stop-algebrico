import type { Game, Round } from "./game";

// Read the first local format without writing over the original slot.
export function previous(value: unknown): Game | undefined {
  if (!value || typeof value !== "object") return;
  type Board = Omit<Round, "seed">;
  const old = value as {
    players: { name: string }[];
    vars: number;
    level: number;
    count: number;
    negative: boolean;
    clock: number;
    board: Board;
    phase: string;
    left: number;
    until: number;
    tally: number[];
    log: { board: Board; results: [string, number, number][] }[];
  };
  const validHits = (a: number[]) =>
    Array.isArray(a) &&
    a.length === old.players.length &&
    a.every((n) => Number.isInteger(n) && n >= 0 && n <= old.count);
  const validBoard = (a: Board) =>
    a &&
    Number.isInteger(a.x) &&
    (old.vars === 1 || Number.isInteger(a.y)) &&
    Array.isArray(a.items) &&
    a.items.length === old.count &&
    a.items.every(
      (q) =>
        q &&
        typeof q.text === "string" &&
        typeof q.sub === "string" &&
        Number.isInteger(q.value),
    );
  if (
    !Array.isArray(old.players) ||
    !old.players.length ||
    old.players.length > 15 ||
    old.players.some((p) => !p || typeof p.name !== "string") ||
    ![1, 2].includes(old.vars) ||
    ![1, 2, 3].includes(old.level) ||
    !Number.isInteger(old.count) ||
    old.count < 1 ||
    old.count > 6 ||
    !Number.isFinite(old.left) ||
    !Number.isFinite(old.until) ||
    !Number.isFinite(old.clock) ||
    old.clock < 0 ||
    old.clock > 3600000 ||
    !["play", "paused", "stop", "scores", "end"].includes(old.phase) ||
    !validHits(old.tally) ||
    !validBoard(old.board) ||
    !Array.isArray(old.log) ||
    old.log.some(
      (row) =>
        !row ||
        !validBoard(row.board) ||
        !Array.isArray(row.results) ||
        !validHits(row.results.map((r) => r?.[1])),
    )
  )
    return;
  const round = (b: Board) => ({ ...b, y: b.y ?? 0, seed: 0 });
  return {
    version: 2,
    forms: [],
    teams: old.players.map((p, icon) => ({ name: p.name, icon })),
    rules: {
      variables: old.vars,
      level: old.level,
      count: old.count,
      rounds: old.log.length + 1,
      negative: !!old.negative,
      zero: false,
      natural: false,
      seconds: old.clock / 1000,
    },
    phase: (old.phase === "end" ? "final" : old.phase) as Game["phase"],
    left: old.left,
    until: old.until,
    round: round(old.board),
    hits: old.tally,
    history: old.log.map((row) => ({
      round: round(row.board),
      hits: row.results.map((r) => r[1]),
    })),
  };
}
