<script lang="ts">
  const openGuideOnLoad = ["#como-usar", "#como-jogar"].includes(location.hash);
  if (openGuideOnLoad) history.replaceState(null, "", location.pathname + location.search);
  import { onMount, tick } from "svelte";
  import {
    Play,
    Pause,
    Shuffle,
    Maximize,
    CircleHelp,
    Settings2,
    Trophy,
    Music2,
    AudioLines,
    Volume2,
    VolumeX,
    Plus,
    Minus,
    ArrowRight,
    ChevronLeft,
    BookOpen,
    Download,
    Users,
    RotateCcw,
    Hand,
    Eye,
    Timer,
    Pencil,
    Flag,
    Undo2,
    History,
    Zap,
    Crown,
    Calculator,
    ListChecks,
    ChevronDown,
    X,
    CircleCheck,
    ChevronRight,
  } from "@lucide/svelte";
  import { previous } from "./legacy";
  import Draw from "./Draw.svelte";
  import Face from "./Face.svelte";
  import TeamEditor from "./TeamEditor.svelte";
  import Guide from "./kit/Guide.svelte";
  import Dialog from "./kit/Dialog.svelte";
  import { createAudio, type Music } from "./audio";
  import { full, pref, read, save, load, download } from "./kit/io";
  import {
    team,
    initial,
    restore,
    maxRounds,
    colors,
    teamColor,
    names,
    levels,
    totals,
    start,
    update,
    csv,
    type Game,
    type Event,
    type Team,
    type Rules,
  } from "./game";
  let game = $state.raw<Game | null>(null),
    config = $state(false),
    resume = $state.raw<Game>(),
    ready = $state(false);
  let rules = $state<Rules>({ ...initial }),
    teams = $state<Team[]>([team(0), team(1)]);
  let sound = $state(read("stop-som2", read("stop-algebrico-som", true))),
    music = $state(read("stop-musica", 32)),
    effects = $state(read("stop-efeitos", 64)),
    suspense = $state(read("stop-suspense", true)),
    preview = $state<Music>("investigacao"),
    visible = $state(!document.hidden),
    modal = $state(openGuideOnLoad ? "help" : ""),
    editing = $state(0),
    message = $state("");
  let remaining = $state(0),
    savedAt = 0,
    solo = $state(false),
    revealed = $state(false),
    index = $state(0),
    undo = $state<number[][]>([]),
    draft: Game;
  let last = $derived(!!game && game.history.length + 1 >= game.rules.rounds);
  let scores = $derived(game ? totals(game) : []),
    order = $derived(
      scores
        .map((score, i) => ({ score, i }))
        .sort((a, b) => b.score - a.score),
    );
  let timer: ReturnType<typeof setTimeout>;
  const seed = () => Math.floor(Math.random() * 4294967296);
  function speak(expression: string) {
    return expression
      .replace(/(\d)([xy(])/g, "$1 × $2")
      .replaceAll("²", " ao quadrado ")
      .replaceAll("×", " vezes ")
      .replaceAll("−", " menos ")
      .replaceAll("+", " mais ")
      .replaceAll("(", " abre parênteses ")
      .replaceAll(")", " fecha parênteses ")
      .replaceAll("x", " xis ")
      .replaceAll("y", " ípsilon ");
  }
  function toast(s: string) {
    message = s;
    clearTimeout(timer);
    timer = setTimeout(() => (message = ""), 3800);
  }
  const audio = createAudio();
  const urgent = $derived(!!game?.rules.seconds && remaining <= 10000);
  function toggleSound() {
    sound = !sound;
    if (sound && !music && !effects) {
      music = 32;
      effects = 64;
    }
    unlock();
  }
  $effect(() => {
    pref("stop-som2", sound);
    pref("stop-musica", music);
    pref("stop-efeitos", effects);
    pref("stop-suspense", suspense);
  });
  $effect(() => {
    const phase = game?.phase ?? "home";
    audio.scene(phase === "final" && !game?.history.length ? "empty" : phase, {
      enabled: visible && sound,
      music,
      effects,
      pair: game?.rules.variables === 2,
      urgent: suspense && urgent,
      preview: modal === "audio" ? preview : undefined,
    });
  });
  function unlock() {
    if (sound && visible) audio.unlock();
  }
  function persist() {
    if (game) {
      resume = game;
      save("stop-2", game).catch(() =>
        toast("Não foi possível salvar. Mantenha esta janela aberta."),
      );
    }
  }
  function time(ms: number) {
    const sec = Math.ceil(ms / 1000);
    return [Math.floor(sec / 60), sec % 60]
      .map((t) => String(t).padStart(2, "0"))
      .join(":");
  }
  function countdown() {
    if (game?.phase !== "play" || !game.until) return;
    remaining = Math.max(0, game.until - Date.now());
    if (!remaining) {
      modal = "";
      send("stop");
      return;
    }
    if (remaining <= 5000 && savedAt !== Math.ceil(remaining / 1000)) {
      savedAt = Math.ceil(remaining / 1000);
      audio.cue("toque", 1.05 + (5 - savedAt) * 0.12, 0.8);
    }
  }
  function send(e: Event) {
    if (!game) return;
    game = update(game, e, e === "next" ? seed() : 0);
    remaining = game.left;
    if (e !== "pause" && e !== "resume") {
      solo = false;
      index = 0;
      undo = [];
      savedAt = 0;
    }
    persist();
    window.scrollTo(0, 0);
  }
  function begin(quick = false) {
    if (
      !quick &&
      (!Number.isInteger(rules.seconds) ||
        rules.seconds < 0 ||
        rules.seconds > 3600)
    )
      return toast("Use de 0 a 3.600 segundos inteiros.");
    const t = quick ? [team(0), team(1)] : $state.snapshot(teams),
      r = quick ? { ...initial } : $state.snapshot(rules);
    draft = start(t, r, seed(), Date.now(), quick ? "draw" : "ready");
    if (resume && resume.phase !== "final" && !game) {
      modal = "overwrite";
      return;
    }
    launch();
  }
  function launch() {
    game = draft;
    remaining = game.left;
    modal = "";
    config = false;
    solo = false;
    index = 0;
    undo = [];
    savedAt = 0;
    persist();
    window.scrollTo(0, 0);
  }
  function returnHome() {
    if (game) {
      teams = $state.snapshot(game.teams);
      rules = $state.snapshot(game.rules);
      if (rules.rounds > maxRounds) rules.rounds = initial.rounds;
    }
    game = null;
    config = false;
    modal = "";
    window.scrollTo(0, 0);
  }
  function modify(i: number) {
    editing = i;
    modal = "team";
  }
  function add() {
    if (teams.length >= 15) return;
    let i = names.findIndex(
      (n, j) =>
        !teams.some(
          (t) => t.icon === j || t.name.toLowerCase() === n.toLowerCase(),
        ),
    );
    if (i >= 0) teams.push(team(i));
    else {
      let k = teams.length + 1;
      while (teams.some((t) => t.name === "Equipe " + k)) k++;
      teams.push({ icon: teams.length, name: "Equipe " + k });
    }
    tick().then(() =>
      document
        .getElementById("teams")
        ?.lastElementChild?.scrollIntoView({ block: "nearest" }),
    );
  }
  function score(i: number, d: number) {
    if (!game || game.phase !== "scores") return;
    const v = game.hits[i] + d;
    if (v < 0 || v > game.rules.count) return;
    undo.push([...game.hits]);
    if (d > 0) audio.cue("ponto", 1 + (v - 1) * 0.05);
    else audio.cue("toque", 0.75);
    game = { ...game, hits: game.hits.map((h, j) => (i === j ? v : h)) };
    persist();
  }
  function pause() {
    if (game?.phase === "play" || game?.phase === "draw") send("pause");
  }
  function finishDraw() {
    if (game?.phase === "draw") send(document.hidden ? "pause" : "play");
  }
  function askEnd() {
    pause();
    modal = "end";
  }
  function keydown(e: KeyboardEvent) {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if ((!modal || modal === "audio") && e.key.toLowerCase() === "m") {
      toggleSound();
      return;
    }
    if (modal || !game) return;
    if (e.code === "Space" && game.phase === "draw") {
      e.preventDefault();
      finishDraw();
      return;
    }
    if (
      game.phase === "review" &&
      solo &&
      ["ArrowLeft", "ArrowRight"].includes(e.key)
    ) {
      e.preventDefault();
      const next = Math.min(
        game.round.items.length - 1,
        Math.max(0, index + (e.key === "ArrowRight" ? 1 : -1)),
      );
      if (index !== next) {
        index = next;
        revealed = false;
      }
    }
    if (e.code === "Space" && game.phase === "play") {
      e.preventDefault();
      send("stop");
    }
    if (e.key.toLowerCase() === "p" && ["paused", "play"].includes(game.phase))
      send(game.phase === "play" ? "pause" : "resume");
  }
  onMount(() => {
    load<Game>("stop-2")
      .then((s) => {
        s ??= previous(read("stop-algebrico-v1", null));
        if (s?.version === 2 && s.teams?.length) {
          resume = restore(s);
        }
      })
      .catch(() => toast("Salvamento local indisponível."))
      .finally(() => (ready = true));
    const t = setInterval(countdown, 100);
    return () => {
      clearInterval(t);
      clearTimeout(timer);
      audio.dispose();
    };
  });
</script>

<svelte:window
  onclickcapture={unlock}
  onkeydown={(event) => {
    unlock();
    keydown(event);
  }}
  onpagehide={() => {
    visible = false;
    pause();
  }}
  onpageshow={() => (visible = !document.hidden)}
/>
<svelte:document
  onvisibilitychange={() => {
    visible = !document.hidden;
    if (document.hidden && (game?.phase === "draw" || game?.phase === "play"))
      pause();
  }}
/>
<header class="between">
  <button
    class="word flat"
    onclick={() => {
      pause();
      returnHome();
    }}
    aria-label="Início do Stop Algébrico"
  >
    <span class="speed"><i></i></span><span>Stop <b>Algébrico</b></span>
  </button>
  <div class="row tight">
    <button
      class="icon flat"
      title="Música e efeitos (M para silenciar)"
      aria-label="Música e efeitos"
      aria-haspopup="dialog"
      onclick={() => {
        pause();
        modal = "audio";
      }}
    >
      {#if sound && (music || effects)}<Volume2 />{:else}<VolumeX />{/if}
    </button>
    <button
      class="icon flat"
      aria-label="Como usar"
      title="Como usar"
      onclick={() => {
        pause();
        modal = "help";
      }}
    >
      <CircleHelp />
    </button>
    <button
      class="icon flat"
      aria-label="Tela cheia"
      title="Tela cheia"
      onclick={full}
    >
      <Maximize />
    </button>
  </div>
</header>
{#snippet badge(t: Team)}<Face
    team={{ face: t.icon, color: teamColor(t) }}
  />{/snippet}
{#snippet values(g: Game)}
  <div class="values row center">
    <b><i>x</i> = {g.round.x}</b>{#if g.rules.variables === 2}<b>
        <i>y</i> = {g.round.y}
      </b>{/if}
  </div>
{/snippet}
<main>
  {#if !game && !config}
    <section class="hero enter">
      <div class="illustration" aria-hidden="true">
        <div class="orbit"></div>
        <img
          src="/arrancada.webp"
          alt=""
          width="1050"
          height="1050"
          fetchpriority="high"
        />
      </div>
      <div class="welcome">
        <div class="tag"><Zap fill="currentColor" /> Desafio em equipes</div>
        <h1>
          <i class="speed" aria-hidden="true"><i></i></i>Stop<br /><span>
            Algébrico
          </span>
        </h1>
        <p>
          Resolva as expressões no papel.<br />Terminou primeiro? Grite
          <strong>STOP!</strong>
        </p>
        <div class="start">
          {#if resume}<button
              class="big continue"
              aria-label={resume.phase === "final"
                ? "Ver último placar"
                : "Retomar partida"}
              onclick={() => {
                game = resume!;

                remaining = game.left;
              }}
            >
              <History /><span>
                {resume.phase === "final"
                  ? "Ver último placar"
                  : "Retomar partida"}
              </span>
              <small>
                {resume.phase === "final"
                  ? resume.history.length + " rod."
                  : "Rodada " +
                    (resume.history.length + 1) +
                    "/" +
                    resume.rules.rounds}
              </small><ChevronRight />
            </button>{/if}
          <button
            class="big primary"
            disabled={!ready}
            onclick={() => begin(true)}
          >
            <Play fill="currentColor" />Partida rápida
          </button>
          <button
            class="big custom"
            onclick={() => {
              audio.cue("toque");
              config = true;
              window.scrollTo(0, 0);
            }}
          >
            <Settings2 />Personalizar
          </button><button class="big how" onclick={() => (modal = "help")}>
            <BookOpen />Como usar
          </button>
        </div>
        <div class="meta row">
          <span><Users /> 2 equipes</span><span>
            <Calculator /> 4 expressões
          </span><span><Flag /> {initial.rounds} rodadas</span><span>
            <Timer /> 90 s
          </span>
        </div>
      </div>
    </section>
  {:else if !game}
    <section class="setup enter">
      <div class="row sectionhead">
        <button class="icon" aria-label="Voltar ao início" onclick={returnHome}>
          <ChevronLeft />
        </button>
        <h1>Preparar partida</h1>
      </div>
      <div class="columns">
        <div class="card stack">
          <div class="between">
            <h2 class="row"><Users /> Equipes</h2>
            <b class="pill">{teams.length} / 15</b>
          </div>
          <div class="stack" id="teams">
            {#each teams as t, i}<div
                class="row team"
                style:--team={colors[teamColor(t)]}
              >
                <button
                  class="grow flat"
                  onclick={() => modify(i)}
                  aria-label={"Editar " + t.name}
                >
                  {@render badge(t)}<strong class="grow">
                    {t.name}
                  </strong><Pencil />
                </button>
                <button
                  class="icon flat"
                  disabled={teams.length === 1}
                  aria-label={"Remover " + t.name}
                  onclick={() => teams.splice(i, 1)}
                >
                  <X />
                </button>
              </div>{/each}
          </div>
          <button class="outline" disabled={teams.length === 15} onclick={add}>
            <Plus />Adicionar equipe
          </button>
          {#if teams.length === 1}<p>
              Modo individual. Acompanhe o total de acertos a cada rodada.
            </p>{/if}
        </div>
        <div class="card stack">
          <h2 class="row"><Settings2 /> Configurações</h2>
          <div class="fields">
            <label>
              Variáveis<select bind:value={rules.variables}>
                <option value={1}>Só x</option><option value={2}>x e y</option>
              </select>
            </label>
            <label>
              Nível<select bind:value={rules.level}>
                {#each levels as l, i}<option value={i + 1}>{l}</option>{/each}
              </select>
            </label>
            <label>
              Expressões<select bind:value={rules.count}>
                {#each [1, 2, 3, 4, 5, 6] as n}<option value={n}>
                    {n}
                  </option>{/each}
              </select>
            </label>

            <label>
              Rodadas<select bind:value={rules.rounds}>
                {#each Array(maxRounds) as _, i}<option value={i + 1}>
                    {i + 1}
                  </option>{/each}
              </select>
            </label>
          </div>
          <div class="timing">
            <label>
              Tempo (s)<input
                type="number"
                bind:value={rules.seconds}
                min="0"
                max="3600"
                step="1"
              />
            </label>
            <div class="presets row" role="group" aria-label="Tempos sugeridos">
              {#each [0, 60, 90, 120] as sec}<button
                  aria-pressed={rules.seconds === sec}
                  onclick={() => (rules.seconds = sec)}
                >
                  {sec === 0 ? "Livre" : sec + " s"}
                </button>{/each}
            </div>
          </div>
          <small class="fixed">
            <ListChecks />As expressões se mantêm. Só os valores mudam.
          </small>
          <details>
            <summary>Valores e resultados <ChevronDown /></summary>
            <label>
              <input type="checkbox" bind:checked={rules.zero} />Incluir zero no
              sorteio
            </label>
            <label>
              <input type="checkbox" bind:checked={rules.negative} />Sortear
              números negativos
            </label>
            <label>
              <input type="checkbox" bind:checked={rules.natural} />Apenas
              resultados naturais
            </label>
          </details>
          <button class="big primary" disabled={!ready} onclick={() => begin()}>
            <Shuffle />Sortear expressões
          </button>
        </div>
      </div>
    </section>
  {:else if game.phase === "play" || game.phase === "paused" || game.phase === "draw" || game.phase === "ready"}
    <section
      class={[
        "round enter",
        {
          overtime:
            game.phase === "play" &&
            game.rules.seconds > 0 &&
            remaining <= 10000,
          six: game.rules.count > 4,
        },
      ]}
    >
      <div class="between roundhead">
        <div class="row">
          <h2>Rodada {game.history.length + 1} de {game.rules.rounds}</h2>
          <span class="pill">{levels[game.rules.level - 1]}</span>
        </div>
        <strong
          class={[
            "row clock",
            { urgent: remaining <= 10000 && !!game.rules.seconds },
          ]}
        >
          <Timer />{game.rules.seconds ? time(remaining) : "∞"}
        </strong>
      </div>
      <div class="track">
        <div
          style:width={(game.rules.seconds
            ? remaining / 10 / game.rules.seconds
            : 100) + "%"}
        ></div>
      </div>
      {#if game.phase === "paused"}
        <div class="interlude stack center">
          <Pause size={56} />
          <h1>Rodada pausada</h1>
          <p>O tempo e as expressões estão guardados.</p>
          <button class="big primary" onclick={() => send("resume")}>
            <Play />Continuar
          </button><button onclick={returnHome}>Salvar e sair</button><button
            class="flat"
            onclick={askEnd}
          >
            Encerrar partida
          </button>
        </div>
      {:else}
        {#if game.phase === "ready"}
          <div class="values row center">
            <b><i>x</i> = ?</b>{#if game.rules.variables === 2}<b>
                <i>y</i> = ?
              </b>{/if}
          </div>
        {:else if game.phase === "draw"}
          <Draw {game} done={finishDraw} />
        {:else}
          <div class="locked" aria-live="polite">{@render values(game)}</div>
        {/if}
        <div
          class={[
            "grid",
            {
              one: game.rules.count === 1,
              three: game.rules.count === 3 || game.rules.count > 4,
            },
          ]}
        >
          {#each game.round.items as q, i}
            <div class="expression" style:--i={i}>
              <b>{"ABCDEF"[i]}</b><span
                class={["math", { long: q.text.length >= 8 }]}
              >
                <span aria-hidden="true">
                  {#each q.text.split(/([xy])/) as bit}{#if bit === "x" || bit === "y"}<i
                        class={bit}
                      >
                        {bit}
                      </i>{:else}{bit}{/if}{/each}
                </span><span class="read-out">
                  {speak(q.text)}
                </span>
              </span>
            </div>
          {/each}
        </div>

        {#if game.phase === "ready"}
          <div class="roll-controls">
            <p>
              {game.history.length
                ? "Continuem com as mesmas expressões."
                : "Copiem as expressões antes de começar."}
            </p>
            <button class="primary big" onclick={() => send("draw")}>
              <Shuffle />Sortear {game.rules.variables === 2
                ? "valores"
                : "valor de x"}
            </button>
          </div>
        {:else if game.phase === "draw"}
          <div class="roll-controls">
            <p class="rolling">
              <Shuffle />Sorteando {game.rules.variables === 2
                ? "os valores"
                : "o valor de x"}…
            </p>
            <button onclick={finishDraw}>
              Pular animação <ChevronRight />
            </button>
          </div>
        {:else}
          <div class="row center commands">
            <button onclick={askEnd}><Flag />Encerrar</button><button
              onclick={pause}
            >
              <Pause />Pausar
            </button><button
              class="hot big"
              aria-label="STOP! Espaço"
              aria-keyshortcuts="Space"
              onclick={() => send("stop")}
            >
              <Hand />STOP!<kbd class="desktop" aria-hidden="true">Espaço</kbd>
            </button>
          </div>
        {/if}
      {/if}
    </section>
  {:else if game.phase === "stop"}
    <section class="interlude enter stack center">
      <div class="seal">
        <Hand fill="currentColor" /><span aria-hidden="true"></span>
      </div>
      <h1 class="shout">STOP!</h1>
      <h2>Lápis na mesa!</h2>
      <p>
        Rodada {game.history.length + 1} de {game.rules.rounds} · {game.rules
          .count === 1
          ? "1 expressão"
          : game.rules.count + " expressões"}
      </p>
      <button class="big primary" onclick={() => send("review")}>
        <Eye />Ver gabarito
      </button><button class="flat" onclick={askEnd}>Encerrar partida</button>
    </section>
  {:else if game.phase === "review"}
    <section class="review enter">
      <div class="between wrap">
        <h1>Gabarito</h1>
        {@render values(game)}
      </div>
      <div class="between">
        <b>Rodada {game.history.length + 1} de {game.rules.rounds}</b><button
          onclick={() => {
            solo = !solo;
            revealed = false;
            index = 0;
          }}
        >
          <BookOpen />{solo ? "Mostrar todas" : "Uma por vez"}
        </button>
      </div>
      <div class={["card solutions", { solo }]}>
        {#each game.round.items as q, i}{#if !solo || i === index}
            <div class="equation" style:--step={solo ? 0 : i}>
              <b>{"ABCDEF"[i]}</b><span class="math">
                <span aria-hidden="true">
                  {#each q.text.split(/([xy])/) as bit}{#if bit === "x" || bit === "y"}<i
                        class={bit}
                      >
                        {bit}
                      </i>{:else}{bit}{/if}{/each}
                </span><span class="read-out">
                  {speak(q.text)}
                </span>
              </span><span class="calc">
                {#if solo && !revealed}<button
                    class="hint"
                    onclick={() => {
                      revealed = true;
                      audio.cue("revelar");
                    }}
                  >
                    <Eye />Revelar resolução
                  </button>{:else}<span aria-hidden="true">{q.sub}</span><span
                    class="read-out"
                  >
                    {speak(q.sub)}
                  </span>
                  = <strong class="answer">{q.value}</strong>{/if}
              </span>
            </div>
          {/if}{/each}
        {#if solo}<div class="row center">
            <button
              aria-label="Anterior"
              class="icon"
              disabled={index === 0}
              onclick={() => {
                index--;
                revealed = false;
              }}
            >
              <ChevronLeft />
            </button>{index + 1} de {game.rules.count}<button
              aria-label="Seguinte"
              class="icon"
              disabled={index === game.rules.count - 1}
              onclick={() => {
                index++;
                revealed = false;
              }}
            >
              <ChevronRight />
            </button>
          </div>{/if}
      </div>
      <div class="between wrap">
        <p>
          {game.rules.level === 3
            ? "Qual operação vem primeiro?"
            : game.rules.variables === 2
              ? "Qual resultado mudaria se x e y trocassem de valor?"
              : "Como você substituiu o valor de x?"}
        </p>
        <button class="primary big" onclick={() => send("scores")}>
          Registrar acertos <ArrowRight />
        </button>
      </div>
    </section>
  {:else if game.phase === "scores"}
    <section class="review enter">
      <div class="between wrap">
        <h1>
          {game.teams.length === 1 ? "Seus acertos" : "Acertos por equipe"}
        </h1>
        <button
          class="row"
          disabled={!undo.length}
          onclick={() => {
            game = { ...game!, hits: [...undo.pop()!] };
            audio.cue("toque", 0.75);
            persist();
          }}
        >
          <Undo2 />Desfazer
        </button>
      </div>
      <p class="instructions row">
        <ListChecks /> Rodada {game.history.length + 1} de {game.rules.rounds} · 10
        pontos por acerto
      </p>
      <div class="card scores">
        {#each game.teams as t, i}
          <div class="row mark" style:--team={colors[teamColor(t)]}>
            {@render badge(t)}<strong class="grow">{t.name}</strong>
            <div class="row tight">
              <button
                class="icon"
                aria-label={"Tirar acerto de " + t.name}
                disabled={!game.hits[i]}
                onclick={() => score(i, -1)}
              >
                <Minus />
              </button><b>{game.hits[i]} / {game.rules.count}</b><button
                class="icon"
                aria-label={"Somar acerto de " + t.name}
                disabled={game.hits[i] >= game.rules.count}
                onclick={() => score(i, 1)}
              >
                <Plus />
              </button>
            </div>
            <strong class="points" aria-live="polite">
              {#key game.hits[i]}<span class="point-pop">
                  {scores[i] + game.hits[i] * 10} pts
                </span>{/key}
            </strong>
          </div>{/each}
      </div>
      <div class="row wrap controls">
        <button onclick={() => send("review")}>
          <ChevronLeft />Gabarito
        </button>
        {#if !last}<button onclick={askEnd}><Flag />Encerrar</button>{/if}
        <button class="primary big" onclick={() => send("next")}>
          {#if last}<Trophy />Ver pódio{:else}<Shuffle />Próxima rodada{/if}
        </button>
      </div>
    </section>
  {:else}
    <section class="review final enter center">
      <div class="tag center"><Trophy />Placar final</div>
      {#if game.history.length && order[0].score > 0}<div
          class="confetti"
          aria-hidden="true"
        >
          {#each Array(26) as _, i}<i
              style:--x={((i * 37) % 100) + "%"}
              style:--y={((i * 13) % 83) + "%"}
              style:--spin={i * 71 + "deg"}
              style:--t={-(i % 7) * 0.4 + "s"}
            ></i>{/each}
        </div>{/if}
      <h1>
        {game.history.length === 0
          ? "Partida sem rodadas"
          : order.length === 1
            ? "Seu resultado"
            : order[0].score === order[1].score
              ? "Empate na liderança!"
              : game.teams[order[0].i].name + " em primeiro lugar!"}
      </h1>
      <div class="row podium">
        {#each order.slice(0, 3) as o, j}
          <div
            class={["place", { winner: o.score === order[0].score }]}
            style:--team={colors[teamColor(game.teams[o.i])]}
            style:--rank={order.findIndex((t) => t.score === o.score) + 1}
            style:order={j === 0 ? 2 : j === 1 ? 1 : 3}
          >
            {#if o.score === order[0].score && o.score > 0}<Crown
                class="gold"
                fill="currentColor"
              />{/if}{@render badge(game.teams[o.i])}<strong>
              {game.teams[o.i].name}
            </strong><b>{o.score} pts</b>
            <div>{order.findIndex((t) => t.score === o.score) + 1}º</div>
          </div>{/each}
      </div>
      {#if order.length > 3}<div class="card">
          {#each order.slice(3) as o}<div class="row mark">
              <b>
                {order.findIndex((t) => t.score === o.score) + 1}º
              </b>{@render badge(game.teams[o.i])}<strong class="grow">
                {game.teams[o.i].name}
              </strong><b>{o.score} pts</b>
            </div>{/each}
        </div>{/if}
      <div class="row center wrap">
        <button
          class="big primary"
          onclick={() => {
            teams = $state.snapshot(game!.teams);
            rules = $state.snapshot(game!.rules);
            if (rules.rounds > maxRounds) rules.rounds = initial.rounds;
            begin();
          }}
        >
          <RotateCcw />Revanche
        </button><button onclick={returnHome}>Início</button><button
          onclick={() =>
            download(
              "stop-algebrico.csv",
              csv(game!),
              "text/csv;charset=utf-8",
            )}
        >
          <Download />Exportar CSV
        </button>
      </div>
    </section>
  {/if}
</main>
{#if modal === "audio"}
  <Dialog title="Música e efeitos" close={() => (modal = "")}>
    <div class="stack mixer">
      <button
        class="flat between"
        role="switch"
        aria-checked={sound}
        onclick={toggleSound}
      >
        <span class="row">
          {#if sound}<Volume2 />{:else}<VolumeX />{/if}Som do jogo
        </span><i></i>
      </button>
      <label class="between wrap">
        <span class="row"><Music2 />Ouvir trilha</span>
        <select
          aria-label="Ouvir trilha"
          bind:value={preview}
          disabled={!sound}
          onchange={unlock}
        >
          <option value="investigacao">Investigação</option>
          <option value="rodada">Contra o relógio</option>
          <option value="suspense">Reta final</option>
          <option value="podio">Pódio</option>
        </select>
      </label>
      <label>
        <span class="between">
          <span class="row"><Music2 />Música</span><b>{music}%</b>
        </span>
        <input
          type="range"
          aria-label="Volume da música"
          min="0"
          max="100"
          disabled={!sound}
          bind:value={music}
          oninput={unlock}
        />
      </label>
      <label>
        <span class="between">
          <span class="row"><AudioLines />Efeitos</span><b>{effects}%</b>
        </span>
        <input
          type="range"
          aria-label="Volume dos efeitos"
          min="0"
          max="100"
          disabled={!sound}
          bind:value={effects}
          onchange={() => {
            unlock();
            audio.cue("ponto");
          }}
        />
      </label>
      <button
        class="flat between"
        role="switch"
        disabled={!sound || !music}
        aria-checked={suspense}
        onclick={() => (suspense = !suspense)}
      >
        <span class="row"><Timer />Suspense nos 10 s finais</span><i></i>
      </button>
      <div class="row" role="group" aria-label="Testar efeitos">
        <button
          disabled={!sound || !effects}
          onclick={() => audio.cue("sorteio")}
        >
          <Shuffle />Sorteio
        </button>
        <button
          disabled={!sound || !effects}
          onclick={() => audio.cue("batida")}
        >
          <Hand />STOP!
        </button>
        <button
          disabled={!sound || !effects}
          onclick={() => audio.cue("ponto")}
        >
          <CircleCheck />Acerto
        </button>
      </div>
      <p>Pressione <kbd>M</kbd> para ligar ou desligar o som.</p>
    </div>
  </Dialog>
{:else if modal === "help"}
  <Guide close={() => (modal = "")} />
{:else if modal === "team"}
  <TeamEditor
    animals
    initial={{
      name: teams[editing].name,
      face: teams[editing].icon,
      color: teamColor(teams[editing]),
    }}
    others={teams.filter((_, i) => i !== editing)}
    close={() => (modal = "")}
    commit={({ name, face, color }) => {
      teams[editing] = { name, icon: face, color };
      modal = "";
    }}
  />
{:else if modal}
  <Dialog
    title={modal === "end" ? "Encerrar partida?" : "Começar outra partida?"}
    close={() => (modal = "")}
  >
    <div class="stack">
      <p>
        {modal === "overwrite"
          ? "A partida anterior será substituída."
          : game?.phase === "scores"
            ? "Os acertos marcados serão incluídos no resultado."
            : "A rodada atual ficará fora do placar."}
      </p>
      <div class="row">
        <button onclick={() => (modal = "")}>Cancelar</button><button
          class="primary grow"
          onclick={() => {
            if (modal === "overwrite") launch();
            else send("finish");
            modal = "";
          }}
        >
          <CircleCheck />{modal === "overwrite" ? "Iniciar" : "Ver resultado"}
        </button>
      </div>
    </div>
  </Dialog>{/if}
{#if message}<div class="toast" role="status">{message}</div>{/if}
