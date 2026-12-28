import type { Phase } from "./game";

type Scene = Phase | "home" | "empty";
export type Music = "investigacao" | "rodada" | "suspense" | "podio";
type Settings = {
  enabled: boolean;
  music: number;
  effects: number;
  urgent?: boolean;
  pair?: boolean;
  preview?: Music;
};
type Effect = "sorteio" | "revelar" | "ponto" | "batida" | "toque";
type Clip = Music | Effect;

function theme(scene: Scene): Music | null {
  switch (scene) {
    case "home":
    case "ready":
    case "review":
    case "scores":
      return "investigacao";
    case "play":
    case "paused":
      return "rodada";
    case "final":
      return "podio";
    default:
      return null;
  }
}

// Cada canal tem uma única fonte, inclusive enquanto um arquivo está carregando.
function channel(ctx: AudioContext) {
  let source: AudioBufferSourceNode | undefined;
  let volume: GainNode | undefined;
  let revision = 0;
  let started = 0;
  let gain = 0;

  function stop() {
    revision++;
    if (!source || !volume) return;
    const now = ctx.currentTime;
    volume.gain.setTargetAtTime(0, now, 0.005);
    source.stop(now + 0.03);
    source = undefined;
    volume = undefined;
  }

  async function play(
    buffer: Promise<AudioBuffer>,
    level: number,
    loop = false,
    rate = 1,
    offset = 0,
    maxDelay = Infinity,
  ) {
    stop();
    const token = revision;
    const requested = ctx.currentTime;
    gain = level;
    const data = await buffer;
    if (
      token !== revision ||
      offset >= data.duration ||
      ctx.currentTime - requested > maxDelay
    )
      return;
    source = ctx.createBufferSource();
    source.buffer = data;
    source.loop = loop;
    source.playbackRate.value = rate;
    volume = ctx.createGain();
    volume.gain.value = gain;
    source.connect(volume).connect(ctx.destination);
    started = ctx.currentTime - offset;
    source.start(0, offset);
  }

  function position() {
    if (!source?.buffer) return;
    const elapsed = ctx.currentTime - started;
    return source.loop ? elapsed % source.buffer.duration : elapsed;
  }
  function level(value: number) {
    gain = value;
    volume?.gain.setTargetAtTime(value, ctx.currentTime, 0.015);
  }
  return { play, stop, position, level };
}

export function createAudio() {
  let ctx: AudioContext | undefined;
  let music: ReturnType<typeof channel> | undefined;
  let effects: ReturnType<typeof channel> | undefined;
  const files = new Map<Clip, Promise<AudioBuffer>>();
  let track: Music | null = null;
  let playing = false;
  let offset = 0;
  let phase: Scene = "home";
  let musicLevel = 0;
  let effectLevel = 0;
  let previewing = false;
  let saved: { track: Music | null; offset: number } | undefined;
  let enabled = false;
  let audible = false;

  function load(name: Clip) {
    let buffer = files.get(name);
    if (!buffer) {
      const decoder = ctx!;
      buffer = fetch("/audio/" + name + ".mp3")
        .then((response) => {
          if (!response.ok) throw new Error(name);
          return response.arrayBuffer();
        })
        .then((bytes) => decoder.decodeAudioData(bytes))
        .catch((error) => {
          files.delete(name);
          throw error;
        });
      files.set(name, buffer);
    }
    return buffer;
  }

  function syncMusic() {
    if (!music || !track || !audible || playing) return;
    playing = true;
    const current = track;
    music
      .play(
        load(current),
        musicLevel,
        current === "investigacao" || current === "rodada" || previewing,
        1,
        offset,
      )
      .catch(() => {
        if (track === current) playing = false;
      });
  }

  // O navegador precisa receber a primeira ativação diretamente de um gesto.
  function unlock() {
    try {
      if (!ctx) {
        ctx = new AudioContext();
        music = channel(ctx);
        effects = channel(ctx);
      }
      if (ctx.state !== "running") void ctx.resume().catch(() => {});
      syncMusic();
    } catch {
      /* A partida também funciona sem Web Audio. */
    }
  }

  function scene(next: Scene, settings: Settings) {
    const { music: level, effects: fx, pair, urgent, preview } = settings;
    const previous = phase;
    phase = next;
    enabled = settings.enabled;
    effectLevel = fx / 100;

    const nextTrack =
      preview ??
      (urgent && (next === "play" || next === "paused")
        ? "suspense"
        : theme(next));
    audible = enabled && level > 0 && (next !== "paused" || !!preview);
    musicLevel = (level / 100) * (nextTrack === "podio" ? 0.95 : 0.78);

    if (!enabled || !fx || previous !== next || previewing !== !!preview)
      effects?.stop();
    if (nextTrack !== track || !audible || previewing !== !!preview) {
      const position = music?.position() ?? offset;
      if (!previewing && preview) saved = { track, offset: position };
      if (previewing && !preview) {
        offset = saved?.track === nextTrack ? saved.offset : 0;
        saved = undefined;
      } else {
        offset = nextTrack === track && previewing === !!preview ? position : 0;
      }
      music?.stop();
      playing = false;
    }
    previewing = !!preview;
    track = nextTrack;
    if (playing) music?.level(musicLevel);
    syncMusic();

    if (next === previous || !enabled || previewing) return;
    if (next === "draw") {
      cue("sorteio", pair ? 0.83 : 1.04);
      if (ctx && level)
        void load(urgent ? "suspense" : "rodada").catch(() => {});
    }
    if (next === "play" && previous === "draw") cue("revelar");
    if (next === "stop" && previous === "play") cue("batida", 1, 0.92);
    if (next === "review" || next === "ready") cue("revelar", 0.9);
    if (next === "scores") cue("toque");
    if (ctx && next === "play") {
      if (fx) {
        for (const clip of ["toque", "batida"] as const)
          void load(clip).catch(() => {});
      }
      if (level && !urgent) void load("suspense").catch(() => {});
    }
  }

  function cue(name: Effect, rate = 1, level = 1) {
    if (!enabled || !effects || !effectLevel) return;
    void effects
      .play(load(name), effectLevel * level, false, rate, 0, 0.5)
      .catch(() => {});
  }

  function dispose() {
    music?.stop();
    effects?.stop();
    files.clear();
    void ctx?.close().catch(() => {});
  }

  return { unlock, scene, cue, dispose };
}
