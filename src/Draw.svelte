<script lang="ts">
  import { onMount } from "svelte";
  import { possibleValues, type Game } from "./game";
  let { game, done }: { game: Game; done: () => void } = $props();
  let pair = $derived(game.rules.variables === 2);
  function reel(final: number, index: number) {
    const digits = possibleValues(game.rules);
    const at = digits.indexOf(final);
    return Array.from(
      { length: 14 },
      (_, i) => digits[(at + (13 - i) * (index ? 2 : 1)) % digits.length],
    );
  }
  onMount(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      done();
      return;
    }
    const timer = setTimeout(done, pair ? 2200 : 1830);
    return () => clearTimeout(timer);
  });
</script>

<div
  class="values draw row center"
  role="status"
  aria-label={pair ? "Sorteando x e y" : "Sorteando x"}
>
  {#each pair ? [game.round.x, game.round.y] : [game.round.x] as v, i}
    <b aria-hidden="true" style:--duration={i ? "1.84s" : "1.47s"}>
      <i>{i ? "y" : "x"}</i> =
      <span class="viewport">
        <span class="reel">
          {#each reel(v, i) as number}<span>{number}</span>{/each}
        </span>
      </span>
    </b>
  {/each}
</div>

<style>
  .draw b {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.16em;
    border-color: currentColor;
    animation: ignite 0.33s var(--duration) both;
  }
  .viewport {
    display: inline-block;
    height: 1.12em;
    min-width: 1.28em;
    text-align: center;
    overflow: hidden;
    border-radius: 0.15em;
    background: #040b3870;
    box-shadow: inset 0 0.09em 0.15em #02072450;
    font-variant-numeric: tabular-nums;
  }
  .reel {
    display: block;
    animation: spin var(--duration) cubic-bezier(0.22, 0.01, 0.19, 1) both;
  }
  .reel span {
    display: block;
    height: 1.12em;
    line-height: 1.12;
  }
  @keyframes spin {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(calc(-100% + 1.12em));
    }
  }
  @keyframes ignite {
    0% {
      transform: scale(0.99);
    }
    45% {
      transform: scale(1.13);
      box-shadow: 0 0 0.6em currentColor;
    }
    100% {
      transform: scale(1);
    }
  }
  @media (max-width: 500px) {
    .draw b {
      padding-inline: 0.4em;
    }
  }
</style>
