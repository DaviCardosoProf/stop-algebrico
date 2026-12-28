<script lang="ts">
  import { colors, portraits } from "./game";
  let { team }: { team: { color: number; face: number } } = $props();
</script>

<span
  class="face"
  aria-hidden="true"
  title={portraits[team.face]}
  style:--team={colors[team.color]}
  style:--col={(team.face % 5) * 25 + "%"}
  style:--lineY={(Math.floor(team.face / 5) * 100) / 3 + "%"}
></span>

<style>
  .face {
    flex: none;
    display: inline-block;
    aspect-ratio: 1;
    width: var(--size, 55px);
    border-radius: 50%;
    background: radial-gradient(ellipse at 50% 72%, white, var(--team) 73%);
    border: 2px solid var(--team);
    box-shadow: 0 3px 10px #0005;
    overflow: hidden;
  }
  .face::before {
    content: "";
    display: block;
    width: 100%;
    height: 100%;
    background: url(./elenco.webp) var(--col) var(--lineY) / 500% 400% no-repeat;
  }
</style>
