<script lang="ts">
  import { run } from "svelte/legacy";
  import type { Component } from "svelte";

  import IntroOverview from "./IntroOverview.svelte";
  import ThemeInjector from "$lib/theme/ThemeInjector.svelte";
  import Bar from "$lib/layout/Bar.svelte";
  import Page from "$lib/layout/Page.svelte";
  import MenuList from "$lib/layout/MenuList.svelte";
  import Sidebar from "$lib/layout/Sidebar.svelte";

  import BarDemo from "./demos/BarDemo.svelte";
  import ContainerDemo from "./demos/ContainerDemo.svelte";
  import TagDemo from "./demos/TagDemo.svelte";

  import { onMount, tick } from "svelte";
  import ButtonDemo from "./demos/ButtonDemo.svelte";
  import TypographyDemo from "./demos/TypographyDemo.svelte";
  import SplitPaneDemo from "./demos/SplitPaneDemo.svelte";
  import CheckboxDemo from "./demos/CheckboxDemo.svelte";
  import RadioButtonDemo from "./demos/RadioButtonDemo.svelte";
  import SliderDemo from "./demos/SliderDemo.svelte";
  import ToggleDemo from "./demos/ToggleDemo.svelte";
  import GroupedToggleDemo from "./demos/GroupedToggleDemo.svelte";
  import FormDemo from "./demos/FormDemo.svelte";
  import FormItemDemo from "./demos/FormItemDemo.svelte";
  import VariableDemo from "./demos/VariableDemo.svelte";
  import CustomThemingDemo from "./demos/CustomThemingDemo.svelte";
  import Button from "$lib/controls/Button.svelte";
  import Hero from "$lib/layout/Hero.svelte";
  import PageDemo from "./demos/PageDemo.svelte";
  import SidebarDemo from "./demos/SidebarDemo.svelte";
  import TabDemo from "./demos/TabDemo.svelte";

  import DropdownMenuDemo from "./demos/DropdownMenuDemo.svelte";
  import Themes from "./Themes.svelte";
  import CardDemo from "./demos/CardDemo.svelte";
  import TileDemo from "./demos/TileDemo.svelte";
  import SurfaceDemo from "./demos/SurfaceDemo.svelte";
  import ColorContextDemo from "./demos/ColorContextDemo.svelte";
  import InlineDemo from "./demos/InlineDemo.svelte";
  import StackDemo from "./demos/StackDemo.svelte";
  import RowContainerDemo from "./demos/RowContainerDemo.svelte";
  import ColumnContainerDemo from "./demos/ColumnContainerDemo.svelte";
  import RowsAndColumnsDemo from "./demos/RowsAndColumnsDemo.svelte";
  import DropdownMenu from "$lib/dropdowns/DropdownMenu.svelte";
  import { base } from "$app/paths";
  import Installation from "./Installation.svelte";
  import TooltipDemo from "./demos/TooltipDemo.svelte";
  import DialogDemo from "./demos/DialogDemo.svelte";
  import ProgressDemo from "./demos/ProgressDemo.svelte";
  import TableDemo from "./demos/TableDemo.svelte";
  import AccordionDemo from "./demos/AccordionDemo.svelte";
  import GridLayoutDemo from "./demos/GridLayoutDemo.svelte";
  import DataListDemo from "./demos/DataListDemo.svelte";
  import TextDemo from "./demos/TextDemo.svelte";
  import ColorMixDemo from "./demos/ColorMixDemo.svelte";
  import PassThrough from "./PassThrough.svelte";

  let hash: string = "";
  const updateHash = () => {
    hash = window.location.hash;
  };
  let intersectionObserver: IntersectionObserver;

  onMount(() => {
    updateHash();
    window.addEventListener("hashchange", updateHash);

    // Wait for initial render to complete

    // Use Intersection Observer to watch when sections come into view
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        // Scrolling past Intro/Installation must not replace a selected demo.
        if (theDemo) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const link = entry.target.id ? `#${entry.target.id}` : null;
            if (link) {
              const menuItem = menu.find((item) => item.link === link);
              if (menuItem) {
                theItem = menu.indexOf(menuItem);
              }
            }
          }
        });
      },
      {
        rootMargin: "-100px 0px -50% 0px", // Trigger when element is 100px from top and 50% visible
        threshold: 0,
      },
    );

    // Observe all menu items with links
    menu.forEach((item) => {
      if (item.link && item.link.startsWith("#")) {
        const element = document.querySelector(item.link);
        if (element) {
          intersectionObserver.observe(element);
        }
      }
    });

    return () => {
      window.removeEventListener("hashchange", updateHash);
      intersectionObserver.disconnect();
    };
  });

  let right: boolean = false;
  let showHero = $state(true);

  let menu: {
    name: string;
    link?: string;
    component?: any;
    demo?: string;
    id?: string;
  }[] = [
    { name: "Intro", link: "#Intro" },
    { name: "Installation", link: "#Installation" },
    { name: "Themes", component: Themes },
    {
      name: "Custom Theming",
      component: CustomThemingDemo,
      demo: "CustomTheming",
    },
    { name: "Layout" },

    { name: "Split Pane", component: SplitPaneDemo, demo: "SplitPane" },
    { name: "Tabs", component: TabDemo, demo: "Tab" },
    { name: "Accordion", component: AccordionDemo, demo: "Accordion" },
    { name: "Bar", component: BarDemo, demo: "Bar" },
    { name: "Container", component: ContainerDemo, demo: "Container" },
    { name: "Inline", component: InlineDemo, demo: "Inline" },
    { name: "Stack", component: StackDemo, demo: "Stack" },
    { name: "Page", component: PageDemo, demo: "Page" },
    { name: "Sidebar", component: SidebarDemo, demo: "Sidebar" },
    { name: "Table", component: TableDemo, demo: "Table" },
    { name: "Data List", component: DataListDemo, demo: "DataList" },
    {
      name: "Typography",
      component: TypographyDemo,
      demo: "Typography",
      id: "typography",
    },
    { name: "Text", component: TextDemo, demo: "Text" },
    { name: "Components" },
    { name: "Card", component: CardDemo, demo: "Card" },
    { name: "Tile", component: TileDemo, demo: "Tile" },
    { name: "Surface", component: SurfaceDemo, demo: "Surface" },
    {
      name: "ColorContext",
      component: ColorContextDemo,
      demo: "ColorContext",
    },
    { name: "Tags", component: TagDemo, demo: "Tag" },
    { name: "GridLayout", component: GridLayoutDemo, demo: "GridLayout" },
    {
      name: "RowContainer",
      component: RowContainerDemo,
      demo: "RowContainer",
    },
    {
      name: "ColumnContainer",
      component: ColumnContainerDemo,
      demo: "ColumnContainer",
    },
    {
      name: "Rows and Columns (Legacy)",
      component: RowsAndColumnsDemo,
      demo: "RowsAndColumns",
    },

    { name: "Controls" },
    { name: "Button", component: ButtonDemo, demo: "Button" },
    { name: "Checkbox", component: CheckboxDemo, demo: "Checkbox" },
    { name: "Radio Button", component: RadioButtonDemo, demo: "RadioButton" },
    { name: "Slider", component: SliderDemo, demo: "Slider" },
    { name: "Toggle", component: ToggleDemo, demo: "Toggle" },
    {
      name: "Grouped Toggle",
      component: GroupedToggleDemo,
      demo: "GroupedToggle",
    },
    { name: "Form", component: FormDemo, demo: "Form" },
    { name: "Form Item", component: FormItemDemo, demo: "FormItem" },
    { name: "Overlays" },
    { name: "Dialog", component: DialogDemo, demo: "Dialog" },
    { name: "Tooltip", component: TooltipDemo, demo: "Tooltip" },
    { name: "Dropdowns" },
    {
      name: "Dropdown Menu",
      component: DropdownMenuDemo,
      demo: "DropdownMenu",
    },
    { name: "Miscellaneous" },
    { name: "Color Mixing", component: ColorMixDemo, demo: "ColorMix" },
    { name: "Progress", component: ProgressDemo, demo: "Progress" },

    { name: "Variables", component: VariableDemo, demo: "Variable" },
    {
      name: "Attributes & Classes",
      component: PassThrough,
      demo: "PassThrough",
    },
  ];

  let theDemo: Component | null = $state(null);
  let theItem = $state(0);
  run(() => {
    theDemo = menu[theItem].component;
  });

  function changeItem(newIndex: number) {
    let delta = newIndex - theItem;
    let direction = delta > 0 ? 1 : -1;
    theItem = newIndex;
    // Skip over any headings that aren't actual items
    if (menu[theItem] && !menu[theItem].link && !menu[theItem].component) {
      theItem += direction;
    }
    let theLink = menu[theItem].link || "#demo-area";
    tick().then(() => document.querySelector(theLink)?.scrollIntoView());
  }
  let sideWidth = $state(50);
</script>

<ThemeInjector />
{#if showHero}
  <Hero primary>
    <h1 class="hero-title">Meet <em>ContainCSS</em></h1>
    <p>
      The Simple Svelte Component Library that uses css variables & container
      queries to make your life easier.
    </p>
  </Hero>
{/if}
<Page
  {right}
  sticky
  onStickyChange={(isSticking) => {
    console.log("isSticking", isSticking);
    showHero = !isSticking;
  }}
>
  {#snippet header()}
    <Bar
      primary
      --bar-wrap="nowrap"
      --bar-border-top="none"
      --side-width="{sideWidth}px"
    >
      <div class="icon equal-width"></div>
      <h1 class="site-title"><em>ContainCSS</em></h1>
      <!-- The nav buttons and the menu trigger take the bar's actual colors
           (--current-*, read here on a wrapper inside the bar), so they
           blend in and still brighten on hover, which a transparent button
           can't. These are --button-* / --menu-trigger-* (not a bare
           --bg/--fg) and stop at the trigger: the open menu is its own
           overlay surface, so the bar's text color can't leak onto it. -->
      <div
        class="info equal-width"
        bind:clientWidth={sideWidth}
        style:--button-bg="var(--current-bg)"
        style:--button-fg="var(--current-fg)"
        style:--menu-trigger-bg="var(--current-bg)"
        style:--menu-trigger-fg="var(--current-fg)"
        style:--button-drop-shadow="none"
        style:--button-border="none"
        style:--button-shadow-color="transparent"
      >
        {#if theItem > 0}
          <Button
            aria-label="Previous section"
            onclick={() => changeItem(theItem - 1)}
          >
            <span style="transform:rotate(180deg);display:inline-block;">⮕</span
            >
          </Button>
        {/if}

        <DropdownMenu>
          {#snippet label()}
            <!-- Every section name in one grid cell, only the current one
                 visible: the trigger is as wide as the longest name, so it
                 doesn't jump as you page through sections. -->
            <span class="nav-label">
              {#each menu as item}
                <span class:current={item === menu[theItem]}>{item.name}</span>
              {/each}
            </span>
          {/snippet}

          {#each menu as item, idx}
            <li>
              <Button value={idx} onclick={() => changeItem(idx)}
                >{item.name}</Button
              >
            </li>
          {/each}
        </DropdownMenu>

        <Button aria-label="Next section" onclick={() => changeItem(theItem + 1)}
          >⮕</Button
        >
      </div></Bar
    >
  {/snippet}
  {#snippet footer()}
    <Bar
      --bar-justify="flex-end"
      height="1.5em"
      --bar-border-top="none"
      --bar-border-bottom="none"
      marginBottom="0"
    >
      <a style:color="var(--body-fg)" href="https://tomhinkle.net"
        >by Tom Hinkle</a
      >
    </Bar>
  {/snippet}
  {#snippet sidebar()}
    <Sidebar {right}>
      <MenuList
        --menu-item-justify="start"
        --menu-item-padding="var(--padding) var(--padding) var(--padding) calc(4*var(--padding))"
      >
        {#each menu as item}
          {#if item.link}
            <li>
              <a
                href={item.link}
                class:active={theItem === menu.indexOf(item)}
                onclick={() => {
                  theItem = menu.indexOf(item);
                }}>{item.name}</a
              >
            </li>
          {:else if item.component}
            <li>
              <a
                href="#demo-area"
                class:active={theItem === menu.indexOf(item)}
                onclick={() => {
                  theItem = menu.indexOf(item);
                }}>{item.name}</a
              >
            </li>
          {:else}
            <li>
              <button
                type="button"
                class="subheader"
                class:active={theItem === menu.indexOf(item)}
                onclick={() => {
                  theItem = menu.indexOf(item) + 1;
                }}
              >
                {item.name}
              </button>
            </li>
          {/if}
        {/each}
      </MenuList>
    </Sidebar>
  {/snippet}
  <!-- Match standalone docs pages. Live DemoWithCode panels reset these
       prose-placement variables so examples still show library defaults. -->
  <div class="tutorial-content">
    {#if !theDemo}
      <IntroOverview id="Intro" />
      <Installation />
    {/if}
    <div id="demo-area" class:empty={!theDemo}>
      {#if theDemo}
        {#if menu[theItem].demo}
          <a href="{base}/component/{menu[theItem].demo}" target="_blank"
            >Open separate page to experiment with theming</a
          >
        {/if}
        {@const SvelteComponent = theDemo}
        <SvelteComponent />
      {/if}
      {#if theItem < menu.length - 1}
        {@const nextItem = menu.find((m, i) => i > theItem && m.component)}
        {#if nextItem}
          <Bar --bar-justify="end">
            {#if theDemo}
              <Button
                secondary
                onclick={() => {
                  theDemo = null;
                }}>Back to Overview</Button
              >
            {/if}
            <Button primary onclick={() => changeItem(menu.indexOf(nextItem))}>
              Next: {nextItem.name}
            </Button>
          </Bar>
        {/if}
      {/if}
    </div>
  </div>

  <!-- Help Svelte Pre-Render routes... -->
  <div class="hidden">
    {#each menu as item}
      {#if item.demo}
        <a href="{base}/component/{item.demo}" target="_blank">{item.name}</a>
      {/if}|
    {/each}
  </div>
</Page>

<style>
  .tutorial-content {
    display: contents;
    --prose-margin-inline: 0;
  }

  /* Only here so the prerender crawler finds every /component page. It used
     to be visibility:hidden, which still lays out -- and the links run
     together into one unbreakable "A|B|C..." word ~600px wide, which gave
     every phone a sideways scroll. The crawler reads the HTML, not layout. */
  .hidden {
    display: none;
  }
  .info {
    display: flex;
    justify-content: end;
    align-items: center;
  }
  .equal-width {
    min-width: var(--side-width);
  }
  .nav-label {
    display: inline-grid;
  }
  .nav-label > span {
    grid-area: 1 / 1;
    visibility: hidden;
  }
  .nav-label > .current {
    visibility: visible;
  }
  .site-title {
    white-space: nowrap;
  }
  .hero-title {
    text-align: center;
  }
  /* Hero is an inline-size container, so once it's too narrow for the
     theme's headline the headline scales with the hero (not the viewport)
     instead of running off the edge of a phone. */
  @container (max-width: 500px) {
    .hero-title {
      font-size: 13cqi;
    }
  }

  /* The header Bar is itself an inline-size container, so its children can
     answer to the bar's width rather than the viewport's. When there isn't
     room for the centered title with matching spacers on both sides, drop the
     spacer and let the title and the section nav share one row: the nav
     takes whatever is left, and the dropdown trigger truncates its label
     instead of pushing the row onto a second line. */
  @container (max-width: 640px) {
    .icon {
      display: none;
    }
    .site-title {
      flex: 0 0 auto;
      font-size: 1.25rem;
    }
    .info {
      flex: 1 1 0;
      min-width: 0;
    }
    .equal-width {
      min-width: 0;
    }
  }
  @container (max-width: 300px) {
    .site-title {
      display: none;
    }
  }
  .subheader {
    padding: var(--padding);
    font-weight: bold;
  }
  #demo-area {
    min-height: 100dvh;
    box-sizing: border-box;
  }
  #demo-area.empty {
    min-height: 0;
  }
</style>
