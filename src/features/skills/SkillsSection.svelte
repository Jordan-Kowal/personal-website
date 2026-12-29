<script lang="ts">
  import { Backpack } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import { Section } from "@/components/layout";
  import { PixelCursor } from "@/components/ui";
  import { hasWebGL, onceVisible, stepIndex } from "@/utils";
  import {
    BAG_ITEMS,
    type BagItem,
    emptySlots,
    POCKETS,
    RARITIES,
  } from "./bag";
  import ItemSheet from "./components/ItemSheet.svelte";
  import type { SkillName } from "./constants";
  import { SKILL_ICONS } from "./icons";
  // Type-only, so three.js stays out of the main bundle until the dynamic import below.
  import type InventoryCanvasComponent from "./inventory/InventoryCanvas.svelte";
  import SkillIconSvg from "./inventory/SkillIconSvg.svelte";
  import type { InventoryItem } from "./inventory/types";
  import { itemColors } from "./look";
  import { nearestRow } from "./nearestRow";
  import { inspectSkill, skillSelection } from "./selection.svelte";
  import { layoutOffset } from "./utils";

  // Small slots per row at the three widths of the grid. Same numbers in the CSS.
  const COLUMNS = [9, 6, 4];
  const COLORS = BAG_ITEMS.map((item) => itemColors(item.name, item.category));

  let isArmed = $state(false);
  let isOpen = $state(false);
  let isBoardVisible = $state(false);
  let board: HTMLElement | undefined = $state();
  let previewed: SkillName | undefined = $state();
  let InventoryCanvas: typeof InventoryCanvasComponent | undefined = $state();
  let placements: InventoryItem[] = $state([]);
  const slots: Record<string, HTMLElement | undefined> = $state({});
  const icons: Record<string, HTMLElement | undefined> = $state({});
  const pointer = $state({ x: 0, y: 0, isInside: false });

  let shown = $derived(
    BAG_ITEMS.find(
      (item) => item.name === (previewed ?? skillSelection.name),
    ) ?? BAG_ITEMS[0],
  );
  let spinning = $derived(BAG_ITEMS.map((item) => item.name === previewed));
  let isAnimated = $derived(isBoardVisible && !prefersReducedMotion.current);

  // The six legendary items fill their own rows at every width: only small ones leave a gap.
  const smallCount = (items: BagItem[]) =>
    items.filter((item) => item.rarity !== "legendary").length;

  // Layout offsets, not screen rects: the reveal animation shifts the board while it scrolls in.
  const measure = () => {
    if (!board) return;
    const container = board;
    placements = BAG_ITEMS.map((item, i) => {
      const element = icons[item.name];
      const offset = element
        ? layoutOffset(element, container)
        : { x: 0, y: 0 };
      const size = element?.offsetWidth ?? 0;
      return {
        icon: SKILL_ICONS[item.name],
        ...COLORS[i],
        x: offset.x + size / 2,
        y: offset.y + size / 2,
        size,
      };
    });
  };

  const loadBoard = () => {
    if (!hasWebGL()) return;
    import("./inventory/InventoryCanvas.svelte").then((module) => {
      measure();
      InventoryCanvas = module.default;
    });
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!board || !isBoardVisible || event.pointerType !== "mouse") return;
    const rect = board.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.isInside =
      pointer.x >= 0 &&
      pointer.y >= 0 &&
      pointer.x <= rect.width &&
      pointer.y <= rect.height;
  };

  const slotBoxes = () =>
    BAG_ITEMS.map(({ name }) => {
      const slot = slots[name];
      return {
        x: slot?.offsetLeft ?? 0,
        y: slot?.offsetTop ?? 0,
        width: slot?.offsetWidth ?? 0,
        height: slot?.offsetHeight ?? 0,
      };
    });

  const handleKeydown = (event: KeyboardEvent, name: SkillName) => {
    const index = BAG_ITEMS.findIndex((item) => item.name === name);
    const isVertical = event.key === "ArrowUp" || event.key === "ArrowDown";
    const next = isVertical
      ? nearestRow({
          boxes: slotBoxes(),
          index,
          direction: event.key === "ArrowUp" ? "up" : "down",
        })
      : stepIndex({ index, count: BAG_ITEMS.length, key: event.key });
    if (next === index) return;
    event.preventDefault();
    inspectSkill(BAG_ITEMS[next].name);
    slots[BAG_ITEMS[next].name]?.focus();
  };

  // Touch has no hover: a finger that scrolls over the bag must not change the sheet.
  const preview = (event: PointerEvent, name: SkillName) => {
    if (event.pointerType === "mouse") previewed = name;
  };

  onMount(() => {
    isArmed = true;
    const resizeObserver = new ResizeObserver(measure);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isBoardVisible = entry.isIntersecting;
    });
    if (board) {
      resizeObserver.observe(board);
      visibilityObserver.observe(board);
    }
    return () => {
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  });
</script>

<svelte:window onpointermove={handlePointerMove} />

<Section
  id="skills"
  eyebrow="Inventory"
  icon="chest"
  title="Skills"
  intro="Everything I've picked up along the way."
>
  <div class="reveal bag-window">
    <header class="bag-bar">
      <span class="bag-title font-display">
        <Backpack size={20} /> Backpack
      </span>
    </header>

    <div class="bag-body">
      <div class="pocket">
        <div
          bind:this={board}
          class="board"
          class:armed={isArmed}
          class:open={isOpen}
          role="listbox"
          tabindex="-1"
          aria-label="Skills"
          aria-orientation="horizontal"
          onpointerleave={() => (previewed = undefined)}
          {@attach onceVisible(() => (isOpen = true))}
          {@attach onceVisible(loadBoard, "300px")}
        >
          <PixelCursor target={slots[shown.name]} />
          {#if InventoryCanvas}
            <div class="board-3d" aria-hidden="true">
              <InventoryCanvas
                items={placements}
                {spinning}
                {pointer}
                {isAnimated}
              />
            </div>
          {/if}
          {#each POCKETS as pocket (pocket.title)}
            <div role="group" aria-label={pocket.title}>
              <p class="pocket-title" aria-hidden="true">
                {pocket.title}
                <span>{pocket.items.length}</span>
              </p>
              <div class="slots">
                {#each pocket.items as item (item.name)}
                  {@const i = BAG_ITEMS.indexOf(item)}
                  <button
                    bind:this={slots[item.name]}
                    type="button"
                    role="option"
                    class="slot rarity-{item.rarity}"
                    style:--i={i}
                    style:--own={COLORS[i].color}
                    aria-selected={skillSelection.name === item.name}
                    tabindex={skillSelection.name === item.name ? 0 : -1}
                    onpointerenter={(event) => preview(event, item.name)}
                    onclick={() => inspectSkill(item.name)}
                    onkeydown={(event) => handleKeydown(event, item.name)}
                  >
                    <span
                      bind:this={icons[item.name]}
                      class="slot-icon"
                      class:under-3d={InventoryCanvas}
                    >
                      <SkillIconSvg
                        icon={SKILL_ICONS[item.name]}
                        color="currentColor"
                      />
                    </span>
                    <span class="slot-name">{item.name}</span>
                  </button>
                {/each}
                {#each COLUMNS as columns (columns)}
                  {#each { length: emptySlots(smallCount(pocket.items), columns) } as _, i (i)}
                    <span class="slot vacant on-{columns}" aria-hidden="true"
                    ></span>
                  {/each}
                {/each}
              </div>
            </div>
          {/each}
        </div>
        <p class="legend">
          {#each RARITIES as { id, label, meaning } (id)}
            <span class="rarity-{id}">
              <span class="swatch"></span>
              <span><b>{label}</b> {meaning}</span>
            </span>
          {/each}
        </p>
      </div>
      <ItemSheet item={shown} color={COLORS[BAG_ITEMS.indexOf(shown)].color} />
    </div>
  </div>
</Section>

<style>
  /* One window, framed like a game menu: a title bar, the pocket, the sheet of the selected item. */
  .bag-window {
    border-radius: var(--radius-card);
    border: 2px solid var(--color-line);
    background: var(--color-surface);
    box-shadow:
      0 0 0 4px var(--color-page),
      0 0 0 5px var(--color-line),
      0 40px 80px -40px rgb(0 0 0 / 0.9);
  }
  .bag-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1rem;
    padding: 0.85rem 1.25rem;
    border-bottom: 1px solid var(--color-line);
    background: var(--color-raised);
    border-radius: 16px 16px 0 0;
  }
  .bag-title {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 1.15rem;
    color: var(--color-ink);
  }
  .bag-title :global(svg) {
    color: var(--color-accent);
  }
  .bag-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 17rem;
  }
  .pocket {
    padding: 1rem;
    border-right: 1px solid var(--color-line);
    background: #181410;
    border-bottom-left-radius: 16px;
  }
  .bag-body > :global(.sheet) {
    border-bottom-right-radius: 16px;
  }
  .board {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  /* The 3D items stand over their slots; the flat icons stay underneath for no-WebGL visitors. */
  .board-3d {
    position: absolute;
    inset: 0;
    z-index: 4;
    pointer-events: none;
    animation: fade-in 400ms var(--ease-soft) both;
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
  .pocket-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0 0 0.5rem;
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--color-ink);
  }
  .pocket-title span {
    font-weight: 600;
    color: var(--color-muted);
  }
  .slots {
    display: grid;
    /* Half slots: nine small items to a row, or six legendary ones. */
    grid-template-columns: repeat(18, minmax(0, 1fr));
    gap: 0.35rem;
  }
  .rarity-legendary {
    --tint: #ffb52e;
  }
  .rarity-epic {
    --tint: #b57bff;
  }
  .rarity-rare {
    --tint: #4fa3ff;
  }
  .rarity-common {
    --tint: #8d7f70;
  }
  /* A sunken cell: dark at the top edge, a hair of light at the bottom one. */
  .slot {
    position: relative;
    grid-column: span 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    aspect-ratio: 1;
    min-width: 0;
    padding: 0.7rem 0.1rem 0.2rem;
    border-radius: 9px;
    border: 1px solid
      color-mix(in oklab, var(--tint, #342b22) 55%, var(--color-line));
    background: radial-gradient(
      circle at 50% 38%,
      color-mix(in oklab, var(--tint, #0f0c0a) 34%, #0f0c0a),
      color-mix(in oklab, var(--tint, #0f0c0a) 10%, #0f0c0a) 78%
    );
    box-shadow:
      inset 0 4px 8px rgb(0 0 0 / 0.7),
      inset 0 -1px 0 rgb(255 255 255 / 0.05);
    color: var(--own);
    transition: border-color var(--t-control);
  }
  .slot:not(.vacant):hover,
  .slot[aria-selected="true"] {
    border-color: var(--tint);
  }
  /* The best loot takes more room in the bag, like a two-handed sword. */
  .slot.rarity-legendary {
    grid-column: span 3;
    gap: 0.6rem;
    border-width: 2px;
  }
  .slot.rarity-legendary .slot-name {
    font-size: 0.95rem;
    font-weight: 700;
  }
  .slot.rarity-legendary .slot-icon {
    width: 44%;
  }
  .slot:focus-visible {
    outline-offset: 7px;
  }
  .slot.vacant {
    display: none;
    opacity: 0.45;
  }
  .slot.vacant.on-9 {
    display: block;
  }
  .slot-icon {
    width: 42%;
    aspect-ratio: 1;
    transition: scale var(--t-surface) var(--ease-spring);
  }
  .slot-icon.under-3d {
    visibility: hidden;
  }
  .slot:hover .slot-icon {
    scale: 1.18;
  }
  .slot:active .slot-icon {
    scale: 0.86;
    transition-duration: var(--t-press);
  }
  .slot-name {
    display: grid;
    place-items: center;
    min-height: 1.7em;
    max-width: 100%;
    font-size: 0.67rem;
    font-weight: 600;
    line-height: 1.1;
    text-align: center;
    color: var(--color-ink);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1.5rem;
    margin: 1rem 0 0;
    font-size: 0.8rem;
    color: var(--color-muted);
  }
  .legend > span {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
  }
  .legend b {
    color: var(--color-ink);
  }
  .swatch {
    width: 0.85rem;
    height: 0.85rem;
    flex: none;
    border-radius: 4px;
    border: 1px solid var(--tint);
    background: color-mix(in oklab, var(--tint) 45%, #0f0c0a);
  }
  /* Opening the bag drops the items in their slots, only once the script is there to do it. */
  .armed:not(.open) :is(.slot-icon, .slot-name) {
    opacity: 0;
  }
  .open :is(.slot-icon, .slot-name) {
    animation: drop 380ms var(--ease-spring) backwards;
    animation-delay: calc(min(var(--i), 24) * 18ms);
  }
  @keyframes drop {
    from {
      opacity: 0;
      transform: translateY(-14px) scale(0.6);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .armed:not(.open) :is(.slot-icon, .slot-name) {
      opacity: 1;
    }
  }
  /* The sheet goes under the bag: 6 columns of low slots, then 4 on a phone. */
  @media (max-width: 1149px) {
    .bag-body {
      grid-template-columns: minmax(0, 1fr);
    }
    .pocket {
      border-right: 0;
      border-radius: 0;
    }
    .slots {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
    .slot {
      grid-column: span 1;
      aspect-ratio: auto;
      height: 5.25rem;
    }
    .slot-icon,
    .slot.rarity-legendary .slot-icon {
      width: 1.9rem;
      flex: none;
    }
    .slot.rarity-legendary {
      flex-direction: row;
      grid-column: span 3;
      padding: 0 0.6rem;
    }
    .slot.vacant.on-9 {
      display: none;
    }
    .slot.vacant.on-6 {
      display: block;
    }
  }
  @media (max-width: 639px) {
    .bag-bar {
      padding: 0.75rem;
    }
    .pocket {
      padding: 0.75rem 0.5rem;
    }
    .slots {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.3rem;
    }
    .slot-name {
      font-size: 0.6rem;
      letter-spacing: -0.02em;
    }
    .slot.rarity-legendary {
      grid-column: span 2;
    }
    .slot.rarity-legendary .slot-name {
      font-size: 0.85rem;
      text-align: left;
    }
    .slot.vacant.on-6 {
      display: none;
    }
    .slot.vacant.on-4 {
      display: block;
    }
  }
</style>
