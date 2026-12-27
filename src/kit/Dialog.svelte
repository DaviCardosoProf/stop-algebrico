<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import { X } from "@lucide/svelte";
  let {
    title,
    close,
    children,
    wide = false,
  }: {
    title: string;
    close: () => void;
    children: Snippet;
    wide?: boolean;
  } = $props();
  let box: HTMLDialogElement;
  onMount(() => {
    box.showModal();
    return () => box?.close();
  });
</script>

<dialog
  bind:this={box}
  class={{ wide }}
  aria-label={title}
  oncancel={(e) => {
    e.preventDefault();
    close();
  }}
>
  <div class="between dialoghead">
    <h2>{title}</h2>
    <button class="icon" aria-label="Fechar" onclick={close}><X /></button>
  </div>
  {@render children()}
</dialog>
