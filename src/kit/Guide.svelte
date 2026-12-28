<script lang="ts">
  import { onMount } from "svelte";
  import { openGuide, type GuideAction } from "./tour.js";
  import data from "./guide.json";
  import "./guide.css";

  let { close, action }: { close: () => void; action?: GuideAction } = $props();

  onMount(() => {
    return openGuide(data, "/guia/", close, action);
  });
</script>
