<script lang="ts">
  import { SKILL_ICONS } from "@/features/skills/icons";
  import SkillIconSvg from "@/features/skills/inventory/SkillIconSvg.svelte";
  import type { Project } from "../types";
  import { toThumbnailUrl } from "../utils";

  let { project, isLoaded }: { project: Project; isLoaded: boolean } = $props();
</script>

<!-- The look of one project on the shelf: a game cartridge, its label, its name. -->
<span class="cartridge" class:loaded={isLoaded}>
  <span class="sticker">
    {#if project.screenshots.length > 0}
      <img
        src={toThumbnailUrl(project.screenshots[0])}
        alt=""
        loading="lazy"
        decoding="async"
      />
    {:else}
      <span class="logo">
        <SkillIconSvg
          icon={SKILL_ICONS[project.skills[0]]}
          color="currentColor"
        />
      </span>
    {/if}
  </span>
  <span class="name">{project.name}</span>
  <span class="pins"></span>
</span>

<style>
  .cartridge {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 0.5rem 0.5rem 0.9rem;
    border-radius: 10px 10px 4px 4px;
    border: 1px solid #45392d;
    background: linear-gradient(#352b22, #2a221b);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.08),
      0 10px 18px -12px rgb(0 0 0 / 0.9);
    transition:
      translate var(--t-surface) var(--ease-spring),
      background-color var(--t-control),
      border-color var(--t-control);
  }
  .sticker {
    display: grid;
    place-items: center;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    border-radius: 5px;
    background: #14110e;
  }
  .sticker img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top;
    filter: saturate(0.55) brightness(0.8);
    transition: filter var(--t-surface);
  }
  .logo {
    width: 36%;
    aspect-ratio: 1;
    color: var(--color-muted);
    transition: color var(--t-control);
  }
  .name {
    display: grid;
    place-items: center;
    flex: 1;
    min-height: 2.6rem;
    font-size: 0.75rem;
    font-weight: 700;
    line-height: 1.15;
    text-align: center;
    color: var(--color-ink);
  }
  /* The gold contacts along the bottom edge. */
  .pins {
    position: absolute;
    right: 18%;
    bottom: 0;
    left: 18%;
    height: 6px;
    background: repeating-linear-gradient(
      90deg,
      var(--color-accent-deep) 0 4px,
      transparent 4px 7px
    );
    opacity: 0.55;
    transition: opacity var(--t-control);
  }
  :global(button:hover) > .cartridge {
    translate: 0 -5px;
    border-color: var(--color-muted);
  }
  :global(button:active) > .cartridge {
    translate: 0 3px;
    transition-duration: var(--t-press);
  }
  :global(button:hover) > .cartridge img,
  .loaded img {
    filter: none;
  }
  .cartridge.loaded {
    border-color: var(--color-accent);
    background: linear-gradient(#4a3a18, #33280f);
  }
  .loaded .pins {
    opacity: 1;
  }
  .loaded .logo {
    color: var(--color-accent);
  }
</style>
