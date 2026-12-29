<script lang="ts">
  import { ZoomIn } from "@lucide/svelte";
  import { SKILL_ICONS } from "@/features/skills/icons";
  import SkillIconSvg from "@/features/skills/inventory/SkillIconSvg.svelte";
  import type { Project } from "../types";
  import { toScreenshotUrl, toThumbnailUrl } from "../utils";

  type Props = {
    project: Project;
    /** Receives the index of the screenshot to enlarge. */
    onZoom: (index: number) => void;
  };

  let { project, onZoom }: Props = $props();
  let shot = $state(0);
</script>

<div class="console">
  <div class="inside">
    <div class="screen" class:alone={project.screenshots.length < 2}>
      {#if project.screenshots.length > 0}
        {#key shot}
          <button
            type="button"
            class="picture"
            aria-label="Enlarge screenshot {shot + 1} of {project.name}"
            onclick={() => onZoom(shot)}
          >
            <img
              src={toScreenshotUrl(project.screenshots[shot])}
              alt="{project.name}, screenshot {shot + 1}"
              loading="lazy"
              decoding="async"
            />
            <span class="zoom" aria-hidden="true"><ZoomIn size={18} /></span>
          </button>
        {/key}
      {:else}
        <!-- No picture: the project gets a title screen. -->
        <div class="title-screen">
          <span class="title-name font-display">{project.name}</span>
          <span class="title-icons" aria-hidden="true">
            {#each project.skills as skill (skill)}
              <span class="title-icon">
                <SkillIconSvg icon={SKILL_ICONS[skill]} color="currentColor" />
              </span>
            {/each}
          </span>
        </div>
      {/if}
    </div>
    {#if project.screenshots.length > 1}
      <div class="shots">
        {#each project.screenshots as screenshot, i (screenshot)}
          <button
            type="button"
            class="shot"
            aria-label="Screenshot {i + 1}"
            aria-pressed={shot === i}
            onclick={() => (shot = i)}
          >
            <img
              src={toThumbnailUrl(screenshot)}
              alt=""
              loading="lazy"
              decoding="async"
            />
          </button>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .inside {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .console {
    min-width: 0;
    padding: 1rem;
    border-radius: 14px;
    background: #0f0c0a;
    box-shadow: inset 0 2px 10px rgb(0 0 0 / 0.8);
  }
  .screen {
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    border-radius: 8px;
    background-color: #1a1510;
    background-image: radial-gradient(#2e251b 1.5px, transparent 1.6px);
    background-size: 14px 14px;
    /* Loading a project opens the picture from its middle line, like a set warming up. */
    animation: power-on 340ms var(--ease-soft) both;
  }
  /* Without thumbnails the screen takes their row (3.25rem) and gap (0.75rem), so the shelf never jumps. */
  .screen.alone {
    aspect-ratio: auto;
    height: calc(100cqw / 1.6 + 4rem);
  }
  @keyframes power-on {
    from {
      clip-path: inset(49% 0 49% 0);
    }
    to {
      clip-path: inset(0);
    }
  }
  .picture {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    padding: 0.6rem;
    cursor: zoom-in;
    animation: slide-in var(--t-surface) var(--ease-soft) both;
  }
  @keyframes slide-in {
    from {
      opacity: 0;
      translate: 14px 0;
    }
  }
  .picture img {
    max-width: 100%;
    max-height: 100%;
    min-height: 0;
    border-radius: 5px;
    object-fit: contain;
  }
  .zoom {
    position: absolute;
    right: 0.75rem;
    bottom: 0.75rem;
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 8px;
    background: var(--color-accent);
    color: var(--color-on-accent);
    opacity: 0;
    scale: 0.7;
    transition:
      opacity var(--t-control),
      scale var(--t-surface) var(--ease-spring);
  }
  .picture:is(:hover, :focus-visible) .zoom {
    opacity: 1;
    scale: 1;
  }
  .title-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1.5rem;
    height: 100%;
    padding: 1.5rem;
    text-align: center;
  }
  .title-name {
    font-size: clamp(1.6rem, 4vw, 2.75rem);
    line-height: 1.05;
    color: var(--color-accent);
    text-shadow: 0 4px 0 #6b4a08;
    overflow-wrap: anywhere;
  }
  .title-icons {
    display: flex;
    gap: 1.25rem;
    color: var(--color-ink);
  }
  .title-icon {
    width: 2rem;
    height: 2rem;
  }
  .shots {
    display: flex;
    gap: 0.5rem;
    height: 3.25rem;
  }
  .shot {
    flex: 0 1 4.75rem;
    min-width: 0;
    overflow: hidden;
    border-radius: 6px;
    border: 2px solid transparent;
    background: var(--color-raised);
    opacity: 0.55;
    transition:
      opacity var(--t-control),
      border-color var(--t-control);
  }
  .shot img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top;
  }
  .shot:hover {
    opacity: 1;
  }
  .shot[aria-pressed="true"] {
    opacity: 1;
    border-color: var(--color-accent);
  }
  @media (max-width: 639px) {
    .console {
      padding: 0.6rem;
    }
  }
</style>
