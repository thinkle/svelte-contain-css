<script lang="ts">
  import { onMount } from "svelte";

  export let id: string;
  export let css: string;

  let node: HTMLStyleElement | null = null;

  onMount(() => {
    const style = document.createElement("style");
    style.id = id;
    document.head.appendChild(style);
    node = style;
    return () => style.remove();
  });

  $: if (node) node.textContent = css;
</script>
