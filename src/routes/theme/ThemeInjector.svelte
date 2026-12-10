<script lang="ts">
  import ThemeStyle from "./ThemeStyle.svelte";
  import { accentCss, accentMode } from "./accents";
  import { colorThemes, extraThemes, fullThemes, typographyThemes } from "./options";
  import { themeState } from "./state";

  $: usingFullTheme = $themeState.fullTheme !== 0;
  $: colorTheme = colorThemes[$themeState.colorTheme];
  $: accents = accentCss(
    { primary: $themeState.primaryAccent, secondary: $themeState.secondaryAccent },
    accentMode(colorTheme.file, usingFullTheme),
  );
</script>

<ThemeStyle id="full-injected-style" css={fullThemes[$themeState.fullTheme].css} />
<ThemeStyle id="color-injected-style" css={usingFullTheme ? "" : colorTheme.css} />
<ThemeStyle id="typography-injected-style" css={usingFullTheme ? "" : typographyThemes[$themeState.typographyTheme].css} />
{#each extraThemes as theme, index}
  <ThemeStyle id="extra-{index}-injected-style" css={$themeState.enabledExtras[index] ? theme.css : ""} />
{/each}
<ThemeStyle id="accent-injected-style" css={accents} />
<ThemeStyle id="extra-raw-injected-style" css={$themeState.rawCss ? `:root { ${$themeState.rawCss} }` : ""} />
