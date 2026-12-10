<script lang="ts">
  import IntroOverview from "./IntroOverview.svelte";
  import "$lib/vars/defaults.css";
  import Bar from "$lib/layout/Bar.svelte";
  import Page from "$lib/layout/Page.svelte";
  import MenuList from "$lib/layout/MenuList.svelte";
  import Sidebar from "$lib/layout/Sidebar.svelte";

  import BarDemo from "./demos/BarDemo.svelte";

  import { onMount, tick } from "svelte";
  import type { SvelteComponent } from "svelte";
  import ButtonDemo from "./demos/ButtonDemo.svelte";
  import TypographyDemo from "./demos/TypographyDemo.svelte";
  import SplitPaneDemo from "./demos/SplitPaneDemo.svelte";
  import CheckboxDemo from "./demos/CheckboxDemo.svelte";
  import DataListDemo from "./demos/DataListDemo.svelte";
  import RadioButtonDemo from "./demos/RadioButtonDemo.svelte";
  import Slider from "$lib/controls/Slider.svelte";
  import FormItemDemo from "./demos/FormItemDemo.svelte";
  import VariableDemo from "./demos/VariableDemo.svelte";
  import Button from "$lib/controls/Button.svelte";
  import Hero from "$lib/layout/Hero.svelte";
  import PageDemo from "./demos/PageDemo.svelte";
  import TabDemo from "./demos/TabDemo.svelte";

  import DropdownMenuDemo from "./demos/DropdownMenuDemo.svelte";
  import Themes from "./Themes.svelte";
  import CardDemo from "./demos/CardDemo.svelte";
  import TileDemo from "./demos/TileDemo.svelte";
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
  import TagDemo from "./demos/TagDemo.svelte";
  import ToggleDemo from "./demos/ToggleDemo.svelte";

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
  let showHero = true;

  let menu: { name: string; link?: string; component?: any; demo?: string }[] =
    [
      { name: "Intro", link: "#Intro" },
      { name: "Installation", link: "#Installation" },
      {
        name: "Typography",
        component: TypographyDemo,
        demo: "Typography",
      },
      { name: "Layout" },
      { name: "Split Pane", component: SplitPaneDemo, demo: "SplitPane" },

      { name: "Tabs", component: TabDemo, demo: "Tab" },
      { name: "Accordion", component: AccordionDemo, demo: "Accordion" },
      { name: "Bar", component: BarDemo, demo: "Bar" },
      { name: "Page", component: PageDemo, demo: "Page" },
      { name: "Table", component: TableDemo, demo: "Table" },
      { name: "Data List", component: DataListDemo, demo: "DataList" },
      { name: "Components" },
      { name: "Card", component: CardDemo, demo: "Card" },
      { name: "Tile", component: TileDemo, demo: "Tile" },
      { name: "GridLayout", component: GridLayoutDemo, demo: "GridLayout" },
      {
        name: "Rows and Columns",
        component: RowsAndColumnsDemo,
        demo: "RowsAndColumns",
      },
      { name: "Controls" },
      { name: "Button", component: ButtonDemo, demo: "Button" },
      { name: "Checkbox", component: CheckboxDemo, demo: "Checkbox" },
      { name: "Toggle", component: ToggleDemo, demo: "Toggle" },
      { name: "Radio Button", component: RadioButtonDemo, demo: "RadioButton" },
      { name: "Slider", component: Slider },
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
      { name: "Tag", component: TagDemo, demo: "Tag" },
      { name: "Progress", component: ProgressDemo, demo: "Progress" },
      { name: "Themes", component: Themes },
      { name: "Variables", component: VariableDemo, demo: "Variable" },
    ];

  let theDemo: typeof SvelteComponent | null = null;
  let theItem = 0;
  $: theDemo = menu[theItem].component;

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
  let sideWidth = 50;
</script>

{#if showHero}
  <Hero center={true} bg="var(--primary-bg)" fg="var(--primary-fg)">
    <h1 style="text-align: center">Meet <em>ContainCSS</em></h1>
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
  <Bar slot="header" --bar-border-top="none" --side-width="{sideWidth}px">
    <div class="icon equal-width"></div>
    <h1><em>ContainCSS</em></h1>
    <div
      class="info equal-width"
      bind:clientWidth={sideWidth}
      style:--button-bg="var(--bar-bg, var(--container-bg))"
      style:--button-drop-shadow="none"
      style:--button-border="none"
      style:--button-shadow-color="transparent"
    >
      {#if theItem > 0}
        <Button on:click={() => changeItem(theItem - 1)}>
          <span style="transform:rotate(180deg);display:inline-block;">⮕</span>
        </Button>
      {/if}

      <DropdownMenu --bg="#222">
        <span slot="label">
          {menu[theItem].name}
        </span>

        {#each menu as item, idx}
          <li>
            <Button value={idx} on:click={() => changeItem(idx)}
              >{item.name}</Button
            >
          </li>
        {/each}
      </DropdownMenu>

      <Button on:click={() => changeItem(theItem + 1)}>⮕</Button>
    </div></Bar
  >
  <Bar
    slot="footer"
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
  <Sidebar slot="sidebar" {right}>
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
              on:click={() => {
                theItem = menu.indexOf(item);
              }}>{item.name}</a
            >
          </li>
        {:else if item.component}
          <li>
            <a
              href="#demo-area"
              class:active={theItem === menu.indexOf(item)}
              on:click={() => {
                theItem = menu.indexOf(item);
              }}>{item.name}</a
            >
          </li>
        {:else}
          <li class="subheader" class:active={theItem === menu.indexOf(item)}>
            <button
              type="button"
              class="subheader-button"
              on:click={() => {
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
  {#if !theDemo}
    <div id="Intro">
      <IntroOverview />
    </div>
    <div id="Installation">
      <Installation />
    </div>
  {/if}
  <div id="demo-area" class:empty={!theDemo}>
    {#if theDemo}
      {#if menu[theItem].demo}
        <a href="{base}/component/{menu[theItem].demo}" target="_blank"
          >Open separate page to experiment with theming</a
        >
      {/if}
      <svelte:component this={theDemo} />
    {/if}
    {#if theItem < menu.length - 1}
      {@const nextItem = menu.find((m, i) => i > theItem && m.component)}
      {#if nextItem}
        <Bar --bar-justify="end">
          {#if theDemo}
            <Button
              secondary
              on:click={() => {
                theDemo = null;
              }}>Back to Overview</Button
            >
          {/if}
          <Button primary on:click={() => changeItem(menu.indexOf(nextItem))}>
            Next: {nextItem.name}
          </Button>
        </Bar>
      {/if}
    {/if}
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
  .hidden {
    visibility: hidden;
  }
  .info {
    display: flex;
    justify-content: end;
    align-items: center;
  }
  .equal-width {
    min-width: var(--side-width);
  }
  .subheader {
    padding: 0;
  }
  /* Qualified by .subheader so it outranks MenuList's own button rule,
     which would otherwise give section headings the items' indent and
     weight and make the two indistinguishable. */
  .subheader > .subheader-button {
    width: 100%;
    padding: var(--padding);
    justify-content: start;
    text-align: left;
    background: transparent;
    border: none;
    color: inherit;
    font: inherit;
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
