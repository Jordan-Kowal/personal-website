<script lang="ts">
  import { Canvas } from "@threlte/core";
  import type { ComponentProps } from "svelte";
  import { CustomToneMapping, PCFShadowMap } from "three";
  import Scene from "./Scene.svelte";
  import { installToneMapping } from "./toneMapping";

  const MAX_PIXEL_RATIO = 1.75;

  installToneMapping();

  let {
    pointer,
    anchor,
    isAnimated,
    focus,
    turn,
    onHotspots,
  }: ComponentProps<typeof Scene> = $props();
</script>

<!-- On-demand: frames only render while a task runs, so a paused or offscreen scene costs nothing. -->
<Canvas
  renderMode="on-demand"
  dpr={[1, MAX_PIXEL_RATIO]}
  shadows={PCFShadowMap}
  toneMapping={CustomToneMapping}
>
  <Scene {pointer} {anchor} {isAnimated} {focus} {turn} {onHotspots} />
</Canvas>
