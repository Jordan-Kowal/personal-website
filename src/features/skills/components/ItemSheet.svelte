<script lang="ts">
  import { Diamond, Gamepad2 } from "@lucide/svelte";
  import { loadProject } from "@/features/projects/selection.svelte";
  import { type BagItem, RARITIES } from "../bag";
  import { SkillCategory } from "../constants";
  import { SKILL_ICONS } from "../icons";
  import SkillIconSvg from "../inventory/SkillIconSvg.svelte";

  let { item, color }: { item: BagItem; color: string } = $props();

  // The sheet stays as tall as the bag beside it: the rest is one link away.
  const MAX_PROJECTS = 6;

  let hiddenCount = $derived(
    Math.max(0, item.usage.projects.length - MAX_PROJECTS),
  );
  let entities = $derived([
    ...new Set(item.usage.stops.map((stop) => stop.entity)),
  ]);
  let rarity = $derived(RARITIES.find(({ id }) => id === item.rarity));
</script>

<!-- What the selected item is and where it was used. Under the bag on a phone, held in view while it scrolls. -->
<aside class="sheet" aria-label="Selected skill">
  {#key item.name}
    <div class="pedestal" aria-hidden="true">
      <span class="item-icon" style:color>
        <SkillIconSvg icon={SKILL_ICONS[item.name]} color="currentColor" />
      </span>
    </div>
    <div class="facts">
      <h3 class="m-0 font-display text-2xl leading-tight text-ink">
        {item.name}
      </h3>
      <p class="m-0 text-sm text-muted">
        {rarity?.label} ·
        {item.category}
      </p>
      <p class="summary">
        {#if entities.length > 0}{entities.join(", ")}{/if}
        {#if entities.length > 0 && item.usage.projects.length > 0}·{/if}
        {#if item.usage.projects.length > 0}
          {item.usage.projects.length} project(s)
        {/if}
      </p>
    </div>
    <div class="details">
      {#if item.usage.stops.length > 0}
        <h4 class="label">Used at</h4>
        <ul class="m-0 flex list-none flex-col gap-1.5 p-0">
          {#each item.usage.stops as stop, i (stop.id)}
            <li style:--i={i} class="row">
              <a class="stop-link" href="#stop-{stop.id}">
                {#if typeof stop.logo === "string"}
                  <img src={stop.logo} alt="" width="24" height="24" />
                {:else if stop.logo}
                  <span class="glyph"><stop.logo size={14} /></span>
                {/if}
                <span class="min-w-0 truncate">{stop.entity}</span>
              </a>
            </li>
          {/each}
        </ul>
      {/if}
      {#if item.usage.projects.length > 0}
        <h4 class="label">Found in</h4>
        <ul class="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {#each item.usage.projects.slice(0, MAX_PROJECTS) as project, i (project.id)}
            <li style:--i={i + item.usage.stops.length} class="row">
              <a
                class="project-link"
                href="#projects"
                onclick={() => loadProject(project.id)}
              >
                <Gamepad2 size={12} />
                {project.name}
              </a>
            </li>
          {/each}
          {#if hiddenCount > 0}
            <li style:--i={8} class="row">
              <a class="project-link" href="#projects">+{hiddenCount} more</a>
            </li>
          {/if}
        </ul>
      {/if}
      {#if item.count === 0}
        <p class="passive">
          <Diamond size={14} />
          {#if item.category === SkillCategory.AI}
            Active skill, used every day.
          {:else if item.category === SkillCategory.SoftSkills}
            Passive skill, always on.
          {:else}
            Part of the toolkit.
          {/if}
        </p>
      {/if}
    </div>
  {/key}
</aside>

<style>
  .sheet {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.25rem;
    background: var(--color-surface);
  }
  .pedestal {
    display: grid;
    place-items: center;
    height: 7.5rem;
    border-radius: var(--radius-slot);
    border: 1px solid var(--color-line);
    background: radial-gradient(
      circle at 50% 60%,
      rgb(255 200 61 / 0.2),
      transparent 62%
    );
    perspective: 500px;
  }
  .item-icon {
    width: 4.5rem;
    height: 4.5rem;
    color: var(--color-accent);
    filter: drop-shadow(0 10px 10px rgb(0 0 0 / 0.6));
    animation: present var(--t-signature) var(--ease-spring) both;
  }
  /* The item turns to face you as it is picked up. */
  @keyframes present {
    from {
      transform: rotateY(-120deg) translateY(12px) scale(0.6);
    }
  }
  .summary {
    display: none;
  }
  .details {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .label {
    margin: 0.35rem 0 0;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-muted);
  }
  .row {
    min-width: 0;
    animation: row-in var(--t-surface) var(--ease-soft) both;
    animation-delay: calc(min(var(--i), 8) * 30ms);
  }
  @keyframes row-in {
    from {
      opacity: 0;
      translate: 8px 0;
    }
  }
  .stop-link {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.9rem;
    color: var(--color-ink);
    transition: color var(--t-control);
  }
  .stop-link img,
  .glyph {
    display: grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    flex: none;
    border-radius: 6px;
    background: var(--color-raised);
  }
  .project-link {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.25rem 0.55rem;
    border-radius: 7px;
    background: var(--color-raised);
    font-size: 0.8rem;
    color: var(--color-ink);
    transition:
      background-color var(--t-control),
      color var(--t-control);
  }
  .stop-link:hover,
  .project-link:hover {
    color: var(--color-accent);
  }
  .passive {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    font-size: 0.9rem;
    color: var(--color-muted);
  }
  @media (max-width: 1149px) {
    .sheet {
      position: sticky;
      bottom: 0;
      z-index: 10;
      flex-direction: row;
      align-items: center;
      padding: 0.75rem 1rem;
      border-top: 1px solid var(--color-line);
      border-radius: 0 0 var(--radius-card) var(--radius-card);
    }
    .pedestal {
      flex: none;
      width: 3.75rem;
      height: 3.75rem;
    }
    .item-icon {
      width: 2rem;
      height: 2rem;
    }
    .facts {
      min-width: 0;
    }
    .facts h3 {
      font-size: 1.15rem;
    }
    .summary {
      display: block;
      margin: 0;
      font-size: 0.85rem;
      line-height: 1.3;
    }
    .details {
      display: none;
    }
  }
</style>
