<script lang="ts">
  import { Canvas } from "@threlte/core";
  import type { ComponentProps } from "svelte";
  import { NeutralToneMapping } from "three";
  import InventoryIcons from "./InventoryIcons.svelte";

  const MAX_PIXEL_RATIO = 1.75;

  let {
    items,
    spinning,
    pointer,
    isAnimated,
  }: ComponentProps<typeof InventoryIcons> = $props();
</script>

<!-- Neutral keeps brand colours true, the default greys them. -->
<Canvas
  renderMode="on-demand"
  dpr={[1, MAX_PIXEL_RATIO]}
  shadows={false}
  toneMapping={NeutralToneMapping}
>
  <InventoryIcons {items} {spinning} {pointer} {isAnimated} />
</Canvas>
