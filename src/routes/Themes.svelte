<script lang="ts">
  import { base } from "$app/paths";
  import { accentCss, accentMode, isCustomAccent, MATERIAL_HUES } from "./theme/accents";
  import { colorThemes, extraThemes, fullThemes, headingThemes, typographyThemes } from "./theme/options";
  import { themeState } from "./theme/state";
  import RadioButton from "$lib/controls/RadioButton.svelte";
  import Container from "$lib/layout/Container.svelte";
  import FormItem from "$lib/layout/FormItem.svelte";
  import Checkbox from "$lib/controls/Checkbox.svelte";
  import Code from "$lib/misc/Code.svelte";
  import TextLayout from "$lib/typography/TextLayout.svelte";

  export let includeBlurb = true;
  let showCode = false;

  $: usingFullTheme = $themeState.fullTheme !== 0;
  $: accentRules = accentCss(
    { primary: $themeState.primaryAccent, secondary: $themeState.secondaryAccent },
    accentMode(colorThemes[$themeState.colorTheme].file, usingFullTheme),
  );
  $: preset = fullThemes[$themeState.fullTheme];
  $: presetFiles = $themeState.headingTheme && preset.filesWithoutHeadings
    ? preset.filesWithoutHeadings
    : [preset.file];
  $: themeFiles = [
    "defaults.css",
    ...(usingFullTheme
      ? presetFiles
      : [colorThemes[$themeState.colorTheme].file, typographyThemes[$themeState.typographyTheme].file]),
    headingThemes[$themeState.headingTheme].file,
    ...extraThemes.map((theme, index) => $themeState.enabledExtras[index] ? theme.file : ""),
  ].filter(Boolean);
  $: themeImports = themeFiles.map((file) => `  import "contain-css-svelte/vars/${file}";`).join("\n");
  $: customRules = [
    accentRules.replace(/:root/g, ":global(:root)"),
    $themeState.rawCss ? `:global(:root) {\n  ${$themeState.rawCss.replace(/\n/g, "\n  ")}\n}` : "",
  ].filter(Boolean).join("\n");
  $: themeCode = [
    "<scri" + "pt>\n" + themeImports + "\n</scri" + "pt>",
    customRules ? "<sty" + "le>\n" + customRules + "\n</sty" + "le>" : "",
  ].filter(Boolean).join("\n\n");
</script>

{#if includeBlurb}
  <TextLayout>
    <h2>Themes</h2>
    <p>
      ContainCSS uses CSS properties for theming. You can combine a color theme,
      a typography theme, and additive tweaks, or choose a full preset.
    </p>
  </TextLayout>
{/if}

<Container>
  <FormItem fullWidth>
    <span slot="label">Full Theme Preset</span>
    {#each fullThemes as theme, i}
      <RadioButton bind:group={$themeState.fullTheme} value={i}>{theme.name}</RadioButton>
    {/each}
  </FormItem>

  {#if !usingFullTheme}
    <FormItem fullWidth>
      <span slot="label">Color</span>
      {#each colorThemes as theme, i}
        <RadioButton bind:group={$themeState.colorTheme} value={i}>{theme.name}</RadioButton>
      {/each}
    </FormItem>

    <FormItem fullWidth>
      <span slot="label">Typography</span>
      {#each typographyThemes as theme, i}
        <RadioButton bind:group={$themeState.typographyTheme} value={i}>{theme.name}</RadioButton>
      {/each}
    </FormItem>
  {/if}

  <FormItem fullWidth>
    <span slot="label">Headings</span>
    {#each headingThemes as theme, index}
      <RadioButton bind:group={$themeState.headingTheme} value={index}>{theme.name}</RadioButton>
    {/each}
  </FormItem>
  {#each ["primary", "secondary"] as role}
    {@const key = role === "primary" ? "primaryAccent" : "secondaryAccent"}
    {@const label = role === "primary" ? "Primary accent" : "Secondary accent"}
    <FormItem>
      <span slot="label">{label}</span>
      <select
        aria-label={label}
        value={isCustomAccent($themeState[key]) ? "custom" : $themeState[key]}
        on:change={(event) => {
          const value = event.currentTarget.value;
          $themeState[key] = value === "custom" ? "#3949ab" : value;
        }}
      >
        <option value="">Theme default</option>
        {#each MATERIAL_HUES as hue}
          <option value={hue}>{hue.replace(/-/g, " ")}</option>
        {/each}
        <option value="custom">Custom color</option>
      </select>
      {#if isCustomAccent($themeState[key])}
        <input type="color" aria-label="{label} color" bind:value={$themeState[key]} />
      {/if}
    </FormItem>
  {/each}

  <FormItem fullWidth>
    <span slot="label">Add-ons</span>
    {#each extraThemes as theme, i}
      <Checkbox bind:checked={$themeState.enabledExtras[i]}>{theme.name}</Checkbox>
    {/each}
  </FormItem>
  <FormItem>
    <span slot="label">Extra Variables</span>
    <textarea placeholder="--bg: red;" bind:value={$themeState.rawCss}></textarea>
  </FormItem>
  <FormItem fullWidth>
    <Checkbox bind:checked={showCode}>Show code</Checkbox>
  </FormItem>
  {#if showCode}
    <Code code={themeCode} language="html" />
  {/if}
</Container>
