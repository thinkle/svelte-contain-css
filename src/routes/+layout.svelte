<script lang="ts">
  import { page } from "$app/stores";
  import ThemeInjector from "./theme/ThemeInjector.svelte";
</script>

{#if !$page.route.id?.startsWith("/review")}
  <ThemeInjector />
{/if}

<slot />
