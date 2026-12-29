<script lang="ts">
  import { Diamond, GraduationCap, MapPin, Swords } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { Section } from "@/components/layout";
  import CareerMap from "./components/CareerMap.svelte";
  import { educationData, experienceData } from "./data";
  import {
    formatDuration,
    formatPeriod,
    reachedStopIndex,
    sortLatestFirst,
    trailProgress,
  } from "./utils";

  // The trail fills up to this line, as a fraction of the viewport height.
  const ANCHOR_RATIO = 0.6;

  const STOPS = sortLatestFirst([...experienceData, ...educationData]);

  // Mentoring ran alongside a job: it sits with the studies, so no two bars overlap.
  const MENTORING_ID = 4;
  const LANES = [
    {
      label: "Main quest",
      items: experienceData.filter((item) => item.id !== MENTORING_ID),
    },
    {
      label: "Side quests",
      items: STOPS.filter(
        (item) => item.category === "education" || item.id === MENTORING_ID,
      ),
    },
  ];

  let pointedId: number | undefined = $state();
  let track: HTMLElement | undefined = $state();
  let nodes: HTMLElement[] = $state([]);
  let progress = $state(0);
  let reached = $state(-1);
  let isTracking = $state(false);
  let frame = 0;

  const measure = () => {
    frame = 0;
    if (!track) return;
    const anchorY = window.innerHeight * ANCHOR_RATIO;
    const rect = track.getBoundingClientRect();
    progress = trailProgress({
      trackTop: rect.top,
      trackHeight: rect.height,
      anchorY,
    });
    reached = reachedStopIndex(
      nodes.map((node) => node.getBoundingClientRect().top),
      anchorY,
    );
  };

  const scheduleMeasure = () => {
    if (!frame) frame = requestAnimationFrame(measure);
  };

  onMount(() => {
    measure();
    isTracking = true;
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
    };
  });
</script>

<Section
  id="timeline"
  eyebrow="Adventure map"
  icon="map"
  title="Timeline"
  intro="All the adventures I've been through, from school to work."
>
  <div class="mx-auto max-w-4xl">
    <div class="map-dock">
      <CareerMap
        lanes={LANES}
        currentId={pointedId ?? STOPS[Math.max(0, reached)].id}
        onPoint={(id) => (pointedId = id)}
      />
    </div>

    <div bind:this={track} class="relative">
      <!-- The trail: a dashed path, and the lit part that follows your scroll. -->
      <div class="trail" aria-hidden="true">
        <div class="trail-fill" style:transform="scaleY({progress})"></div>
      </div>

      <ol class="stops" class:tracking={isTracking}>
        {#each STOPS as stop, i (stop.id)}
          {@const isTraining = stop.category === "education"}
          <li
            id="stop-{stop.id}"
            class="stop"
            class:reached={i <= reached}
            class:current={i === reached}
            class:pointed={stop.id === pointedId}
          >
            <p class="when">
              <span class="period">
                {formatPeriod(stop.startDate, stop.endDate)}
              </span>
              <span class="gain">
                <Diamond size={11} fill="currentColor" />
                {formatDuration(stop.startDate, stop.endDate)}
              </span>
            </p>
            <span bind:this={nodes[i]} class="node" aria-hidden="true">
              {#if isTraining}
                <GraduationCap size={16} />
              {:else}
                <Swords size={16} />
              {/if}
            </span>
            <article class="panel">
              {#if typeof stop.logo === "string"}
                <img src={stop.logo} alt="" loading="lazy" class="logo" />
              {:else if stop.logo}
                <span class="logo"><stop.logo size={22} /></span>
              {/if}
              <div class="min-w-0">
                <h3 class="m-0 text-lg leading-tight font-bold text-ink">
                  {stop.title}
                  {#if !stop.endDate}
                    <span class="now font-display">Current quest</span>
                  {/if}
                </h3>
                <p class="m-0 mt-0.5 text-sm text-muted">
                  <span class="font-semibold text-accent">{stop.entity}</span>
                  <span
                    class="inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    · <MapPin size={12} />
                    {stop.location}
                  </span>
                </p>
                <p class="m-0 mt-2 text-sm text-ink/85">{stop.description}</p>
              </div>
            </article>
          </li>
        {/each}
      </ol>
    </div>
  </div>
</Section>

<style>
  .map-dock {
    margin-bottom: 2.5rem;
  }
  .stops {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .trail {
    --rail: 1.25rem;
    position: absolute;
    top: 1.5rem;
    bottom: 1.5rem;
    left: var(--rail);
    width: 4px;
    translate: -50% 0;
    border-radius: 999px;
    background: repeating-linear-gradient(
      to bottom,
      var(--color-line) 0 10px,
      transparent 10px 18px
    );
  }
  .trail-fill {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--color-accent);
    transform-origin: top;
  }
  .stop {
    position: relative;
    display: grid;
    grid-template-columns: 2.5rem minmax(0, 1fr);
    column-gap: 0.75rem;
    scroll-margin-top: 6rem;
  }
  .when {
    grid-column: 2;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.1rem 0.75rem;
    margin: 0;
    padding: 0.75rem 1rem 0;
  }
  .period {
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--color-ink);
  }
  .gain {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
    color: var(--color-muted);
  }
  .node {
    position: absolute;
    top: 0.75rem;
    left: 1.25rem;
    translate: -50% 0;
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 8px;
    border: 2px solid var(--color-line);
    background: var(--color-page);
    color: var(--color-muted);
    transition:
      background-color var(--t-surface),
      border-color var(--t-surface),
      color var(--t-surface),
      scale var(--t-signature) var(--ease-spring);
  }
  .reached .node {
    border-color: var(--color-accent);
    background: #33280f;
    color: var(--color-accent);
  }
  .current .node {
    scale: 1.18;
    background: var(--color-accent);
    color: var(--color-on-accent);
  }
  .panel {
    grid-column: 2;
    display: flex;
    gap: 1rem;
    padding: 0.6rem 1rem 1rem;
  }
  .logo {
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    flex: none;
    border-radius: 10px;
    background: var(--color-raised);
    object-fit: cover;
    color: var(--color-accent);
  }
  .now {
    display: inline-block;
    margin-left: 0.4rem;
    padding: 0.1rem 0.5rem;
    border-radius: 6px;
    background: var(--color-accent);
    color: var(--color-on-accent);
    font-size: 0.75rem;
    font-weight: 500;
    vertical-align: 0.15em;
  }
  /* The row being read, or pointed at on the map, gets a lit bed. */
  .stop::before {
    content: "";
    position: absolute;
    inset: 0 0 0 3.25rem;
    border-radius: 14px;
    background: var(--color-surface);
    opacity: 0;
    transition: opacity var(--t-surface) var(--ease-soft);
    z-index: -1;
  }
  .stops {
    isolation: isolate;
  }
  .stop:is(.current, .pointed, :target)::before {
    opacity: 1;
  }
  .stop.pointed::before,
  .stop:target::before {
    background: #33280f;
  }
  .panel,
  .when {
    transition: opacity var(--t-signature) var(--ease-soft);
  }
  /* Stops ahead of the trail wait dimmed, only once the script can light them up. */
  .tracking .stop:not(.reached, .pointed) :is(.panel, .when) {
    opacity: 0.6;
  }
  /* Wide screens: dates get their own column, and the map stays in view above the list. */
  @media (min-width: 768px) {
    .map-dock {
      position: sticky;
      top: 5rem;
      z-index: 10;
    }
    /* Hides the stops sliding out between the navbar and the map. */
    .map-dock::before {
      content: "";
      position: absolute;
      inset: -3rem 0 50%;
      z-index: -1;
      background: var(--color-page);
    }
    .trail {
      --rail: 12.25rem;
    }
    .stop {
      grid-template-columns: 10rem 2.5rem minmax(0, 1fr);
      scroll-margin-top: 17rem;
    }
    .when {
      grid-column: 1;
      flex-direction: column;
      align-items: flex-end;
      padding: 1rem 0 0;
      text-align: right;
    }
    .node {
      left: 12.25rem;
      top: 1rem;
    }
    .panel {
      grid-column: 3;
      grid-row: 1;
      padding: 1rem;
    }
    .stop::before {
      inset: 0 0 0 14rem;
    }
  }
</style>
