<script lang="ts">
  import { untrack } from "svelte";
  import { Check, Trash2 } from "@lucide/svelte";
  import Dialog from "./kit/Dialog.svelte";
  import Face from "./Face.svelte";
  import { colors, colorNames, portraits } from "./game";

  type Choice = { name: string; face: number; color: number };
  let {
    initial,
    others,
    close,
    commit,
    remove,
    animals = false,
  }: {
    initial: Choice;
    others: { name: string; color?: number }[];
    close: () => void;
    commit: (choice: Choice) => void;
    remove?: () => void;
    animals?: boolean;
  } = $props();
  let draft = $state(untrack(() => ({ ...initial })));
  let duplicate = $derived(
    others.some(
      (other) => other.name.toLowerCase() === draft.name.trim().toLowerCase(),
    ),
  );
  let valid = $derived(!!draft.name.trim() && !duplicate);
  function used(i: number) {
    return !animals && others.some((t) => t.color === i);
  }
  function select(face: number, color: number) {
    if (animals && draft.name === portraits[draft.face])
      draft.name = portraits[face];
    if (!animals && draft.name === "Equipe " + colorNames[draft.color])
      draft.name = "Equipe " + colorNames[color];
    draft.face = face;
    draft.color = color;
  }
</script>

<Dialog wide title="Editar equipe" {close}>
  <form
    class="roster"
    onsubmit={(event) => {
      event.preventDefault();
      if (valid) commit({ ...draft, name: draft.name.trim() });
    }}
  >
    <div class="identity">
      <div class="preview" style:--glow={colors[draft.color]}>
        {#key draft.face}<Face team={draft} />{/key}
      </div>
      <div class="namebox">
        <label>
          Nome<input
            class="fill"
            required
            maxlength="23"
            bind:value={draft.name}
          />
        </label>
        {#if duplicate}<small role="alert">
            Esse nome já está em uso.
          </small>{/if}
      </div>
    </div>
    <div class="gallery">
      <div class="legend">
        <b>{animals ? "Mascote" : "Personagem"}</b><span aria-live="polite">
          {portraits[draft.face]}
        </span>
      </div>
      <div
        class="choices"
        role="group"
        aria-label={animals ? "Mascotes" : "Personagens"}
      >
        {#each portraits as label, face}
          <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={draft.face === face}
            onclick={() => select(face, draft.color)}
          >
            <Face team={{ face, color: draft.color }} />
            {#if draft.face === face}<i><Check /></i>{/if}
          </button>
        {/each}
      </div>
    </div>
    <div class="palette">
      <div class="legend">
        <b>Cor da equipe</b><span>{colorNames[draft.color]}</span>
      </div>
      <div class="swatches" role="group" aria-label="Cor da equipe">
        {#each colors as color, i}
          <button
            type="button"
            title={colorNames[i] + (used(i) ? " · Em uso" : "")}
            disabled={used(i)}
            aria-label={colorNames[i]}
            aria-pressed={draft.color === i}
            style:background={color}
            onclick={() => select(draft.face, i)}
          >
            {#if draft.color === i}<Check />{/if}
          </button>
        {/each}
      </div>
    </div>
    <div class="actions">
      {#if remove}<button
          class="icon flat"
          type="button"
          aria-label="Remover equipe"
          title="Remover equipe"
          onclick={remove}
        >
          <Trash2 />
        </button>{/if}
      <button class="primary grow" disabled={!valid}>
        <Check />Salvar equipe
      </button>
    </div>
  </form>
</Dialog>

<style>
  :global(dialog.wide:has(.roster)) {
    width: min(95vw, 880px, 147dvh);
    max-height: 96dvh;
  }
  .roster {
    display: grid;
    grid-template-columns: minmax(0, 0.69fr) minmax(0, 1fr);
    gap: 18px clamp(20px, 3vw, 42px);
    align-items: center;
  }
  .identity {
    display: grid;
    gap: 12px;
  }
  .preview {
    display: grid;
    place-items: center;
    --size: clamp(95px, 17dvh, 165px);
    filter: drop-shadow(
      0 0 20px color-mix(in srgb, var(--glow) 28%, transparent)
    );
  }
  .preview :global(.face) {
    animation: pop 0.22s ease-out;
  }
  @keyframes pop {
    from {
      transform: scale(0.85) rotate(-6deg);
    }
  }
  .namebox {
    min-width: 0;
  }
  .namebox input {
    margin-top: 5px;
  }
  .namebox small {
    color: #ffbaa8;
  }
  .gallery {
    grid-area: 1/2/4/3;
  }
  .legend,
  .actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
  }
  .legend {
    margin-bottom: 10px;
  }
  .legend span {
    font-weight: 650;
    color: var(--accent);
    text-align: right;
  }
  .choices,
  .swatches {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: clamp(5px, 0.8vw, 10px);
  }
  .choices button,
  .swatches button {
    padding: 0;
    min-height: 0;
    position: relative;
    aspect-ratio: 1;
  }
  .choices button {
    background: radial-gradient(
      ellipse at bottom,
      color-mix(in srgb, var(--tint) 85%, white),
      var(--field)
    );
    border-radius: 20%;
    overflow: visible;
    --size: 95%;
  }
  .choices button :global(.face) {
    box-shadow: none;
    background: none;
    border: none;
  }
  .choices button[aria-pressed="true"] {
    border-color: var(--accent);
    background: linear-gradient(160deg, #fff0a0, #ffb400);
    box-shadow:
      0 0 0 2px var(--accent),
      0 0 18px #ffbf003b;
  }
  .choices i {
    position: absolute;
    bottom: -4px;
    right: -3px;
    display: grid;
    place-items: center;
    color: var(--on);
    background: var(--accent);
    border-radius: 50%;
    width: 29%;
    height: 29%;
    box-shadow: 0 2px 6px #0005;
  }
  .choices i :global(svg),
  .swatches :global(svg) {
    width: 72%;
    height: 72%;
    stroke-width: 3.3;
  }
  .swatches button {
    border-radius: 50%;
    color: #081736;
    box-shadow: inset 0 0 0 2px #fff2;
  }
  .swatches button[aria-pressed="true"] {
    outline: 2px solid white;
    outline-offset: 2px;
  }
  .swatches button:disabled {
    opacity: 0.45;
  }
  .swatches button:disabled:after {
    content: "";
    width: 70%;
    background: #111b39;
    height: 3px;
    transform: rotate(-45deg);
  }
  .choices button:focus-visible,
  .swatches button:focus-visible {
    outline: 3px solid white;
    outline-offset: 3px;
  }
  @media (hover: hover) {
    .choices button:hover,
    .swatches button:hover:enabled {
      transform: translateY(-3px);
      border-color: white;
    }
  }
  @media (max-width: 710px), (max-height: 430px) {
    :global(dialog.wide:has(.roster)) {
      width: min(95vw, 460px);
    }
    .roster {
      grid-template-columns: minmax(0, 1fr);
      margin: 0 14px 17px;
      gap: 14px;
    }
    .identity {
      grid-template-columns: auto 1fr;
      align-items: center;
    }
    .preview {
      --size: 74px;
    }
    .gallery {
      grid-area: auto;
    }
    .choices {
      max-width: min(100%, 48dvh);
      margin: auto;
      gap: 7px;
    }
    .legend {
      margin-bottom: 8px;
      font-size: 15px;
    }
    .swatches {
      grid-template-columns: repeat(10, minmax(0, 1fr));
      gap: 5px;
    }
  }
  @media (max-width: 355px) {
    .swatches {
      grid-template-columns: repeat(5, 1fr);
      max-width: 210px;
      margin: auto;
    }
  }
</style>
