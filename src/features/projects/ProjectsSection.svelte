<script lang="ts">
  import { ChevronLeft, ChevronRight, ExternalLink } from "@lucide/svelte";
  import { Section } from "@/components/layout";
  import { PixelCursor } from "@/components/ui";
  import { GithubIcon } from "@/components/ui/icons";
  import { SKILL_ICONS } from "@/features/skills/icons";
  import SkillIconSvg from "@/features/skills/inventory/SkillIconSvg.svelte";
  import { inspectSkill } from "@/features/skills/selection.svelte";
  import { stepIndex } from "@/utils";
  import Cartridge from "./components/Cartridge.svelte";
  import ProjectScreen from "./components/ProjectScreen.svelte";
  import ScreenshotModal from "./components/ScreenshotModal.svelte";
  import { loadProject, projectSelection } from "./selection.svelte";
  import { SHELF } from "./shelf";

  let player: HTMLElement | undefined = $state();
  let cartridges: HTMLElement[] = $state([]);
  let zoomedShot: number | undefined = $state();

  let index = $derived(
    Math.max(
      0,
      SHELF.findIndex((project) => project.id === projectSelection.id),
    ),
  );
  let project = $derived(SHELF[index]);

  const load = (next: number) => {
    loadProject(SHELF[next].id);
    // On a phone the shelf is taller than the screen: the picture comes back in view.
    player?.scrollIntoView({ block: "nearest" });
  };

  const handleKeydown = (event: KeyboardEvent) => {
    const next = stepIndex({ index, count: SHELF.length, key: event.key });
    if (next === index) return;
    event.preventDefault();
    loadProject(SHELF[next].id);
    cartridges[next]?.focus();
  };
</script>

<Section
  id="projects"
  eyebrow="Side quests"
  icon="quest"
  title="Projects"
  intro="Every project is a side quest. The main story can wait."
>
  <div
    bind:this={player}
    id="project-player"
    class="reveal player"
    role="tabpanel"
    aria-labelledby="cartridge-{project.id}"
  >
    {#key project.id}
      <ProjectScreen {project} onZoom={(shot) => (zoomedShot = shot)} />
      <div class="info">
        <div class="slide" style:--i={0}>
          <span class="status" class:live={!project.archived}>
            {project.archived ? "Retired" : "Live"}
          </span>
          <h3 class="name font-display">{project.name}</h3>
        </div>
        <p class="slide m-0 text-ink/90" style:--i={1}>
          {project.description}
        </p>
        <ul class="slide skills" style:--i={2} aria-label="Built with">
          {#each project.skills as skill (skill)}
            <li>
              <a
                href="#skills"
                class="skill"
                onclick={() => inspectSkill(skill)}
              >
                <span class="skill-icon">
                  <SkillIconSvg
                    icon={SKILL_ICONS[skill]}
                    color="currentColor"
                  />
                </span>
                {skill}
              </a>
            </li>
          {/each}
        </ul>
        <div class="slide actions" style:--i={3}>
          {#if project.websiteUrl}
            <a
              href={project.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="action primary"
              data-strike
            >
              <ExternalLink size={16} /> Open
            </a>
          {/if}
          {#if project.githubUrl}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="action"
              class:primary={!project.websiteUrl}
              data-strike
            >
              <GithubIcon size={16} /> Code
            </a>
          {/if}
        </div>
      </div>
    {/key}
    <div class="pager">
      <button
        type="button"
        class="step"
        aria-label="Previous project"
        disabled={index === 0}
        onclick={() => load(index - 1)}
      >
        <ChevronLeft size={18} />
      </button>
      <span class="font-display text-sm text-muted" aria-live="polite">
        {index + 1} / {SHELF.length}
      </span>
      <button
        type="button"
        class="step"
        aria-label="Next project"
        disabled={index === SHELF.length - 1}
        onclick={() => load(index + 1)}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  </div>

  <div class="reveal shelf" role="tablist" aria-label="All projects">
    <PixelCursor target={cartridges[index]} />
    {#each SHELF as item, i (item.id)}
      <button
        bind:this={cartridges[i]}
        id="cartridge-{item.id}"
        type="button"
        role="tab"
        aria-selected={i === index}
        aria-controls="project-player"
        tabindex={i === index ? 0 : -1}
        onclick={() => load(i)}
        onkeydown={handleKeydown}
      >
        <Cartridge project={item} isLoaded={i === index} />
      </button>
    {/each}
  </div>

  <noscript>
    <ul>
      {#each SHELF as item (item.id)}
        <li>
          <strong>{item.name}</strong>: {item.description}
          {#if item.websiteUrl}<a href={item.websiteUrl}>Open</a>{/if}
          {#if item.githubUrl}<a href={item.githubUrl}>Code</a>{/if}
        </li>
      {/each}
    </ul>
  </noscript>
</Section>

{#if zoomedShot !== undefined}
  <ScreenshotModal
    screenshots={project.screenshots}
    startIndex={zoomedShot}
    onClose={() => (zoomedShot = undefined)}
  />
{/if}

<style>
  .player {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
    gap: 1.75rem;
    padding: 1rem;
    border-radius: var(--radius-card);
    border: 2px solid var(--color-line);
    background: linear-gradient(
      170deg,
      var(--color-raised),
      var(--color-surface)
    );
    box-shadow: 0 40px 80px -40px rgb(0 0 0 / 0.9);
    scroll-margin-top: 5rem;
  }
  .info {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    min-width: 0;
    padding: 1rem 1rem 4.5rem 0;
  }
  /* The facts follow the picture in, one line after the other. */
  .slide {
    animation: follow 260ms var(--ease-soft) both;
    animation-delay: calc(var(--i) * 40ms + 60ms);
  }
  @keyframes follow {
    from {
      opacity: 0;
      translate: 0 10px;
    }
  }
  .status {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--color-muted);
  }
  .status::before {
    content: "";
    width: 0.55rem;
    height: 0.55rem;
    background: var(--color-line);
  }
  .status.live {
    color: var(--color-accent);
  }
  .status.live::before {
    background: var(--color-accent);
    box-shadow: 0 0 10px var(--color-accent);
  }
  .name {
    margin: 0.35rem 0 0;
    font-size: clamp(1.6rem, 3vw, 2.15rem);
    line-height: 1.05;
    color: var(--color-ink);
    overflow-wrap: anywhere;
  }
  .skills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .skill {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.6rem;
    border-radius: 7px;
    background: #15110d;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--color-ink);
    transition: color var(--t-control);
  }
  .skill:hover {
    color: var(--color-accent);
  }
  .skill-icon {
    width: 0.95rem;
    height: 0.95rem;
    transition: rotate var(--t-signature) var(--ease-spring);
  }
  .skill:hover .skill-icon {
    rotate: -14deg;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  .action {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 2.75rem;
    padding: 0 1.25rem;
    border-radius: 999px;
    border: 1px solid var(--color-line);
    font-weight: 700;
    color: var(--color-ink);
    transition:
      background-color var(--t-control),
      border-color var(--t-control),
      color var(--t-control),
      scale var(--t-press);
  }
  .action:hover {
    border-color: var(--color-accent);
    color: var(--color-accent);
  }
  .action:active {
    scale: 0.96;
  }
  .action.primary {
    border-color: var(--color-accent);
    background: var(--color-accent);
    color: var(--color-on-accent);
  }
  .action.primary:hover {
    background: var(--color-accent-deep);
  }
  .pager {
    position: absolute;
    right: 1.5rem;
    bottom: 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  .step {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 10px;
    border: 1px solid var(--color-line);
    color: var(--color-ink);
    transition:
      border-color var(--t-control),
      color var(--t-control),
      scale var(--t-press);
  }
  .step:hover:not(:disabled) {
    border-color: var(--color-accent);
    color: var(--color-accent);
  }
  .step:active:not(:disabled) {
    scale: 0.92;
  }
  .step:disabled {
    opacity: 0.35;
  }
  .shelf {
    position: relative;
    display: grid;
    grid-template-columns: repeat(8, minmax(0, 1fr));
    gap: 1rem 0.75rem;
    margin-top: 1.75rem;
  }
  .shelf button {
    min-width: 0;
    border-radius: 10px;
  }
  .shelf button:focus-visible {
    outline-offset: 7px;
  }
  @media (max-width: 899px) {
    .player {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.5rem;
      padding: 0.6rem;
    }
    .info {
      min-height: 19rem;
      padding: 0.75rem 0.6rem 4.25rem;
    }
    .pager {
      right: 1rem;
      bottom: 0.9rem;
    }
    .shelf {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  @media (max-width: 639px) {
    .shelf {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.8rem 0.6rem;
    }
  }
</style>
