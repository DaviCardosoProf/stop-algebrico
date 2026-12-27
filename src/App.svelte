<script lang="ts">
  import { onMount, tick } from "svelte";
  import {
    Play,
    Pause,
    Shuffle,
    Maximize,
    CircleHelp,
    Settings2,
    Trophy,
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
    Check,
    Flag,
    Undo2,
    History,
    Zap,
    X,
    CircleCheck,
    ChevronRight,
  } from "@lucide/svelte";
  import { previous } from "./legacy";
  import Dialog from "./kit/Dialog.svelte";
  import { full, beep, pref, read, save, load, download } from "./kit/io";
  import {
    team,
    initial,
    mascots,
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
  let game = $state<Game | null>(null),
    config = $state(false),
    resume = $state<Game>(),
    ready = $state(false);
  let rules = $state<Rules>({ ...initial }),
    teams = $state<Team[]>([team(0), team(1)]);
  let sound = $state(read("stop-som2", read("stop-algebrico-som", true))),
    modal = $state(""),
    editing = $state(0),
    name = $state(""),
    ico = $state(0),
    message = $state("");
  let remaining = $state(0),
    savedAt = 0,
    solo = $state(false),
    index = $state(0),
    undo = $state<number[][]>([]),
    draft: Game;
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
  function ring(n: number) {
    if (sound) beep(n);
  }
  function persist() {
    if (game) {
      const snapshot = $state.snapshot(game);
      resume = snapshot;
      save("stop-2", snapshot).catch(() =>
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
    if (remaining < 5100 && savedAt !== Math.ceil(remaining / 1000)) {
      savedAt = Math.ceil(remaining / 1000);
      ring(630);
    }
  }
  function send(e: Event) {
    if (!game) return;
    game = update(game, e, seed());
    remaining = game.left;
    if (e === "stop") ring(300);
    if (e === "next" || e === "finish") ring(780);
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
    draft = start(t, r, seed());
    if (resume && resume.phase !== "final" && !game) {
      modal = "overwrite";
      return;
    }
    launch();
  }
  function launch() {
    game = { ...draft, until: draft.left ? Date.now() + draft.left : 0 };
    remaining = game.left;
    modal = "";
    config = false;
    solo = false;
    index = 0;
    undo = [];
    savedAt = 0;
    persist();
    ring(570);
    window.scrollTo(0, 0);
  }
  function returnHome() {
    if (game) {
      teams = $state.snapshot(game.teams);
      rules = $state.snapshot(game.rules);
    }
    game = null;
    config = false;
    modal = "";
    window.scrollTo(0, 0);
  }
  function modify(i: number) {
    editing = i;
    name = teams[i].name;
    ico = teams[i].icon;
    modal = "team";
  }
  function done() {
    const val = name.trim();
    if (
      !val ||
      teams.some(
        (t, i) => i !== editing && val.toLowerCase() === t.name.toLowerCase(),
      )
    )
      return;
    teams[editing] = { name: val, icon: ico };
    modal = "";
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
    game.hits[i] = v;
    persist();
  }
  function pause() {
    if (game?.phase === "play") send("pause");
  }
  function askEnd() {
    pause();
    modal = "end";
  }
  function keydown(e: KeyboardEvent) {
    if (modal || e.repeat || !game || e.altKey || e.ctrlKey || e.metaKey)
      return;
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
          resume = s.phase === "play" ? update(s, "pause") : s;
        }
      })
      .catch(() => toast("Salvamento local indisponível."))
      .finally(() => (ready = true));
    const t = setInterval(countdown, 100);
    return () => clearInterval(t);
  });
</script>

<svelte:window onkeydown={keydown} onpagehide={pause} />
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
      aria-label={sound ? "Desligar som" : "Ligar som"}
      onclick={() => {
        sound = !sound;
        pref("stop-som2", sound);
        ring(620);
      }}
    >
      {#if sound}<Volume2 />{:else}<VolumeX />{/if}
    </button>
    <button
      class="icon flat"
      aria-label="Como jogar"
      onclick={() => {
        pause();
        modal = "help";
      }}
    >
      <CircleHelp />
    </button>
    <button class="icon flat" aria-label="Tela cheia" onclick={full}>
      <Maximize />
    </button>
  </div>
</header>
{#snippet badge(t: Team)}
  <span
    class="avatar"
    aria-hidden="true"
    style:--h={String((t.icon * 77 + 29) % 360)}
  >
    {mascots[t.icon]}
  </span>
{/snippet}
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
      <div class="illustration">
        <span class="orbit">×</span><span class="orbit">+</span><span
          class="orbit"
        >
          −
        </span><img src="/relogio.svg" alt="" width="340" height="370" />
      </div>
      <div class="welcome">
        <div class="tag"><Zap fill="currentColor" /> Desafio em equipes</div>
        <h1>Stop<br /><span>Algébrico</span></h1>
        <p>
          Resolva as expressões no papel. Terminou primeiro? Grite <strong>
            STOP!
          </strong>
        </p>
        <div class="start">
          {#if resume}<button
              class="big primary"
              onclick={() => {
                game = $state.snapshot(resume!);
                remaining = game.left;
              }}
            >
              <History />{resume.phase === "final"
                ? "Ver último placar"
                : "Retomar partida"}
            </button>{/if}
          <button
            class={["big", { primary: !resume }]}
            disabled={!ready}
            onclick={() => begin(true)}
          >
            <Play fill="currentColor" />Partida rápida
          </button>
          <button
            class="big"
            onclick={() => {
              config = true;
              window.scrollTo(0, 0);
            }}
          >
            <Settings2 />Personalizar
          </button>
        </div>
        <div class="meta row">
          <Users /> 2 equipes <span></span> 4 expressões <span></span> 90 s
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
            {#each teams as t, i}<div class="row team">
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
              Tempo em s<input
                type="number"
                bind:value={rules.seconds}
                min="0"
                max="3600"
                step="1"
              />
            </label>
          </div>
          <small>Use zero para jogar sem limite de tempo.</small>
          <details>
            <summary>Valores e resultados</summary>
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
            <Shuffle />Sortear rodada
          </button>
        </div>
      </div>
    </section>
  {:else if game.phase === "play" || game.phase === "paused"}
    <section class={["round enter", { six: game.rules.count > 4 }]}>
      <div class="between roundhead">
        <div class="row">
          <h2>Rodada {game.history.length + 1}</h2>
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
        {@render values(game)}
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
            <div class="expression">
              <b>{"ABCDEF"[i]}</b><span
                class={["math", { long: q.text.length >= 9 }]}
              >
                <span aria-hidden="true">{q.text}</span><span class="read-out">
                  {speak(q.text)}
                </span>
              </span>
            </div>
          {/each}
        </div>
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
    </section>
  {:else if game.phase === "stop"}
    <section class="interlude enter stack center">
      <div class="seal"><Hand /></div>
      <h1 class="shout">STOP!</h1>
      <h2>Lápis na mesa!</h2>
      <p>Qual expressão deu mais trabalho?</p>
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
        <b>Rodada {game.history.length + 1}</b><button
          onclick={() => {
            solo = !solo;
            index = 0;
          }}
        >
          <BookOpen />{solo ? "Mostrar todas" : "Uma por vez"}
        </button>
      </div>
      <div class={["card solutions", { solo }]}>
        {#each game.round.items as q, i}{#if !solo || i === index}
            <div class="equation">
              <b>{"ABCDEF"[i]}</b><span class="math">
                <span aria-hidden="true">{q.text}</span><span class="read-out">
                  {speak(q.text)}
                </span>
              </span><span class="calc">
                <span aria-hidden="true">{q.sub}</span><span class="read-out">
                  {speak(q.sub)}
                </span>
                = <strong>{q.value}</strong>
              </span>
            </div>
          {/if}{/each}
        {#if solo}<div class="row center">
            <button
              aria-label="Anterior"
              class="icon"
              disabled={index === 0}
              onclick={() => index--}
            >
              <ChevronLeft />
            </button>{index + 1} de {game.rules.count}<button
              aria-label="Seguinte"
              class="icon"
              disabled={index === game.rules.count - 1}
              onclick={() => index++}
            >
              <ChevronRight />
            </button>
          </div>{/if}
      </div>
      <div class="between wrap">
        <p>Como você substituiu cada letra?</p>
        <button class="primary big" onclick={() => send("scores")}>
          Registrar acertos <ArrowRight />
        </button>
      </div>
    </section>
  {:else if game.phase === "scores"}
    <section class="review enter">
      <div class="between wrap">
        <h1>Acertos por equipe</h1>
        <button
          class="row"
          disabled={!undo.length}
          onclick={() => {
            game!.hits = undo.pop()!;
            persist();
          }}
        >
          <Undo2 />Desfazer
        </button>
      </div>
      <p>Rodada {game.history.length + 1} · 10 pontos por acerto</p>
      <div class="card scores">
        {#each game.teams as t, i}
          <div class="row mark">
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
            <strong class="points">{scores[i] + game.hits[i] * 10} pts</strong>
          </div>{/each}
      </div>
      <div class="row wrap controls">
        <button onclick={() => send("review")}>
          <ChevronLeft />Gabarito
        </button><button onclick={askEnd}><Flag />Encerrar</button><button
          class="primary big"
          onclick={() => send("next")}
        >
          <Shuffle />Próxima rodada
        </button>
      </div>
    </section>
  {:else}
    <section class="review final enter center">
      <div class="tag center"><Trophy />Placar final</div>
      <h1>
        {game.history.length === 0
          ? "Partida sem rodadas"
          : order.length === 1
            ? "Seu resultado"
            : order[0].score === order[1].score
              ? "Empate na liderança!"
              : "Vitória de " + game.teams[order[0].i].name + "!"}
      </h1>
      <div class="row podium">
        {#each order.slice(0, 3) as o, j}
          <div
            class={["place", { winner: o.score === order[0].score }]}
            style:--rank={order.findIndex((t) => t.score === o.score) + 1}
            style:order={j === 0 ? 2 : j === 1 ? 1 : 3}
          >
            {@render badge(game.teams[o.i])}<strong>
              {game.teams[o.i].name}
            </strong><b>{o.score} pts</b>
            <div>{order.findIndex((t) => t.score === o.score) + 1}º</div>
          </div>{/each}
      </div>
      {#if order.length > 3}<div class="card">
          {#each order.slice(3) as o}<div class="row mark">
              <b>{order.findIndex((t) => t.score === o.score) + 1}º</b><strong
                class="grow"
              >
                {game.teams[o.i].name}
              </strong><b>{o.score} pts</b>
            </div>{/each}
        </div>{/if}
      <details>
        <summary>
          Resultados por rodada · {game.history.length}
        </summary>{#each game.history as h, i}<p>
            <b>Rodada {i + 1}</b> · {game.teams
              .map(
                (t, j) => t.name + " " + h.hits[j] + "/" + h.round.items.length,
              )
              .join(" · ")}
          </p>{/each}
      </details>
      <div class="row center wrap">
        <button
          class="big primary"
          onclick={() => {
            teams = $state.snapshot(game!.teams);
            rules = $state.snapshot(game!.rules);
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
      <p>
        <strong>Para discutir</strong> · Em que situação x − y e y − x têm o mesmo
        valor?
      </p>
    </section>
  {/if}
</main>
{#if modal}
  <Dialog
    title={modal === "team"
      ? "Personalizar equipe"
      : modal === "help"
        ? "Como jogar"
        : modal === "end"
          ? "Encerrar partida?"
          : "Começar outra partida?"}
    close={() => (modal = "")}
  >
    <div class="stack">
      {#if modal === "team"}
        <label class="stack">
          Nome<input bind:value={name} maxlength="23" />
        </label>
        <div class="mascots">
          {#each mascots as m, i}<button
              aria-label={names[i]}
              aria-pressed={ico === i}
              onclick={() => {
                if (name === names[ico]) name = names[i];
                ico = i;
              }}
            >
              {m}
            </button>{/each}
        </div>
        {#if teams.some((t, i) => i !== editing && t.name.toLowerCase() === name
                .trim()
                .toLowerCase())}<p>Esse nome já está em uso.</p>{/if}
        <button
          class="primary"
          disabled={!name.trim() ||
            teams.some(
              (t, i) =>
                i !== editing &&
                t.name.toLowerCase() === name.trim().toLowerCase(),
            )}
          onclick={done}
        >
          <Check />Salvar equipe
        </button>
      {:else if modal === "help"}
        <p>
          1. Cada equipe recebe papel e lápis. Escolha uma partida rápida ou
          personalize a dificuldade e o tempo.
        </p>
        <p>
          2. Substitua as letras pelos números sorteados. Por exemplo, se x = 3,
          então 2x + 1 = 7.
        </p>
        <p>
          3. Ao ouvir “STOP!”, toque no botão ou aperte a barra de espaço. P
          pausa ou retoma.
        </p>
        <p>
          4. Revele as contas, discuta as estratégias e atribua 10 pontos por
          acerto. O número de rodadas é livre.
        </p>
        <a
          href="https://davicardosoprof.github.io/stop-algebrico/"
          target="_blank"
          rel="noreferrer"
        >
          Davi Cardoso · Guia para professores ↗
        </a>
      {:else}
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
      {/if}
    </div>
  </Dialog>{/if}
{#if message}<div class="toast" role="status">{message}</div>{/if}
