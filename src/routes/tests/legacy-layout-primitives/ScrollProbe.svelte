<script lang="ts">
  import { getPageScroller } from "$lib/index";
  export let label: string;
  const getScroller = getPageScroller();
  let found = "";

  function backToTop() {
    const scroller = getScroller();
    found = scroller ? "page" : "none";
    scroller?.scrollTo({ top: 0, behavior: "instant" });
  }
</script>

<button type="button" data-scroller={found} on:click={backToTop}>{label}</button>
