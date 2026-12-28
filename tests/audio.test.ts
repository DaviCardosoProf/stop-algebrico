import { afterEach, expect, test, vi } from "vitest";
import { createAudio } from "../src/audio";

afterEach(() => {
  vi.unstubAllGlobals();
});
const settings = { enabled: true, music: 32, effects: 64 };

function setup() {
  let now = 0;
  const events: {
    name: string;
    loop: boolean;
    offset: number;
    stopped: boolean;
    rate: number;
  }[] = [];
  class Context {
    state = "running";
    get currentTime() {
      return now;
    }
    createBufferSource() {
      const entry = {
        name: "",
        loop: false,
        offset: 0,
        stopped: false,
        rate: 1,
      };
      return {
        playbackRate: { value: 1 },
        buffer: { name: "" },
        loop: false,
        connect: (node: unknown) => node,
        start(_: number, offset: number) {
          entry.name = this.buffer.name;
          entry.loop = this.loop;
          entry.offset = offset;
          entry.rate = this.playbackRate.value;
          events.push(entry);
        },
        stop() {
          entry.stopped = true;
        },
      };
    }
    createGain() {
      return { gain: { setTargetAtTime() {} }, connect() {} };
    }
    async decodeAudioData(name: string) {
      return { name, duration: 20 };
    }
    async close() {}
  }
  vi.stubGlobal("AudioContext", Context);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (path: string) => ({
      ok: true,
      arrayBuffer: async () => path.split("/").pop()!.split(".")[0],
    })),
  );
  const audio = createAudio();
  audio.unlock();
  return {
    audio,
    events,
    active: () =>
      events
        .filter((e) => !e.stopped)
        .map((e) => e.name)
        .sort(),
    advance(seconds: number) {
      now += seconds;
    },
  };
}
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

test("sorteio, rodada e STOP substituem o som anterior mesmo ao pular a animação", async () => {
  const { audio, active, events } = setup();
  audio.scene("draw", { ...settings, pair: true });
  audio.scene("play", settings);
  await flush();
  expect(active()).toEqual(["revelar", "rodada"]);
  expect(events.some((e) => e.name === "sorteio")).toBe(false);
  expect(events.find((e) => e.name === "rodada")?.loop).toBe(true);
  audio.scene("stop", settings);
  await flush();
  expect(active()).toEqual(["batida"]);
});

test("pausar guarda a posição e silenciar cancela efeitos pendentes", async () => {
  const { audio, active, events, advance } = setup();
  audio.scene("play", settings);
  await flush();
  advance(23);
  audio.scene("paused", settings);
  expect(active()).toEqual([]);
  advance(5);
  audio.scene("play", settings);
  await flush();
  expect(events.at(-1)?.offset).toBe(3);
  audio.cue("toque");
  audio.scene("play", { ...settings, enabled: false });
  await flush();
  expect(active()).toEqual([]);
  audio.scene("play", { ...settings, music: 0 });
  audio.cue("toque");
  await flush();
  expect(active()).toEqual(["toque"]);
});

test("a música continua entre gabarito e acertos, sem sobrepor efeitos", async () => {
  const { audio, events, active } = setup();
  audio.scene("review", settings);
  await flush();
  audio.scene("scores", settings);
  audio.cue("ponto");
  audio.cue("ponto", 1.1);
  await flush();
  expect(active()).toEqual(["investigacao", "ponto"]);
  expect(events.filter((e) => e.name === "investigacao")).toHaveLength(1);
  expect(events.at(-1)?.rate).toBe(1.1);
  audio.dispose();
  expect(active()).toEqual([]);
});

test("só há fanfarra com rodadas registradas e ela toca uma vez", async () => {
  const { audio, events, active, advance } = setup();
  audio.scene("empty", settings);
  await flush();
  expect(events).toHaveLength(0);
  audio.scene("final", settings);
  await flush();
  advance(30);
  audio.scene("final", { ...settings, enabled: false });
  audio.scene("final", settings);
  audio.unlock();
  await flush();
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({ name: "podio", loop: false });
  expect(active()).toEqual([]);
});

test("o suspense respeita a pausa e a prévia não apaga a posição da rodada", async () => {
  const { audio, events, active, advance } = setup();
  audio.scene("play", settings);
  await flush();
  advance(15);
  const urgent = { ...settings, urgent: true };
  audio.scene("play", urgent);
  await flush();
  expect(active()).toEqual(["suspense"]);
  advance(4);
  audio.scene("paused", urgent);
  audio.scene("paused", { ...urgent, preview: "podio" });
  await flush();
  expect(active()).toEqual(["podio"]);
  advance(8);
  audio.scene("paused", urgent);
  audio.scene("play", urgent);
  await flush();
  expect(events.at(-1)).toMatchObject({ name: "suspense", offset: 4 });
});
