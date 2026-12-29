<script lang="ts">
  import { prefersReducedMotion, Spring } from "svelte/motion";
  import { onceVisible } from "@/utils";
  import type { TimelineItem } from "../types";
  import { axisSpan, formatPeriod, yearTicks } from "../utils";

  type Props = {
    lanes: { label: string; items: TimelineItem[] }[];
    /** The stop being read below, lit on the map. */
    currentId: number | undefined;
    onPoint: (id: number | undefined) => void;
  };

  // A January 1st, before the first stop.
  const AXIS_START = "2009-01-01";

  let { lanes, currentId, onPoint }: Props = $props();
  let hasEntered = $state(false);
  let isArmed = $state(false);

  let current = $derived(
    lanes.flatMap((lane) => lane.items).find((item) => item.id === currentId),
  );
  const playhead = new Spring(100, { stiffness: 0.09, damping: 0.75 });

  $effect(() => {
    isArmed = true;
  });

  // The playhead rests on the end of the stop being read: today for the current job.
  $effect(() => {
    const span = current && axisSpan(current, AXIS_START);
    playhead.set(span ? span.left + span.width : 100, {
      instant: prefersReducedMotion.current,
    });
  });
</script>

<!-- Every stop on one axis of years. It stays in view while the list scrolls, on wide screens. -->
<div
  class="map"
  class:armed={isArmed}
  class:entered={hasEntered}
  {@attach onceVisible(() => (hasEntered = true))}
>
  <div class="plot">
    {#each yearTicks(AXIS_START) as { year, left } (year)}
      <span class="tick" class:major={year % 2 === 1} style:left="{left}%">
        <span class="year">
          {year}
        </span>
      </span>
    {/each}
    {#each lanes as lane (lane.label)}
      <div class="lane" role="group" aria-label={lane.label}>
        {#each lane.items as item (item.id)}
          {@const span = axisSpan(item, AXIS_START)}
          <a
            href="#stop-{item.id}"
            class="bar"
            class:training={item.category === "education"}
            class:current={item.id === currentId}
            style:left="{span.left}%"
            style:width="{span.width}%"
            aria-label="{item.title}, {item.entity}, {formatPeriod(
              item.startDate,
              item.endDate,
            )}"
            title="{item.entity}, {formatPeriod(item.startDate, item.endDate)}"
            onpointerenter={() => onPoint(item.id)}
            onpointerleave={() => onPoint(undefined)}
            onfocus={() => onPoint(item.id)}
            onblur={() => onPoint(undefined)}
          >
            {#if typeof item.logo === "string"}
              <img src={item.logo} alt="" />
            {:else if item.logo}
              <item.logo size={14} />
            {/if}
            <span class="bar-name">{item.entity}</span>
          </a>
        {/each}
      </div>
    {/each}
    <span class="playhead" style:left="{playhead.current}%" aria-hidden="true"
    ></span>
  </div>
</div>

<style>
  .map {
    padding: 0.9rem 1.25rem 2.1rem;
    border-radius: var(--radius-card);
    border: 1px solid var(--color-line);
    background: var(--color-surface);
    box-shadow: 0 24px 40px -20px var(--color-page);
  }
  .plot {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  .lane {
    position: relative;
    height: 2.1rem;
  }
  .tick {
    position: absolute;
    top: 0;
    bottom: -0.35rem;
    width: 1px;
    background: var(--color-line);
    opacity: 0.6;
  }
  .year {
    display: none;
    position: absolute;
    top: calc(100% + 0.2rem);
    translate: -50% 0;
    font-size: 0.75rem;
    color: var(--color-muted);
  }
  .major .year {
    display: block;
  }
  .bar {
    position: absolute;
    top: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
    padding: 0 0.3rem;
    overflow: hidden;
    border-radius: 7px;
    /* The gap between two jobs that touch. */
    border-right: 2px solid var(--color-surface);
    background: #5c4714;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--color-ink);
    transform-origin: left;
    transition:
      background-color var(--t-control),
      color var(--t-control);
  }
  .bar img {
    width: 1.4rem;
    height: 1.4rem;
    flex: none;
    border-radius: 4px;
  }
  .bar :global(svg) {
    flex: none;
  }
  /* A bar too short for a name shows its logo alone. */
  .bar {
    container-type: inline-size;
  }
  @container (max-width: 4rem) {
    .bar-name {
      display: none;
    }
  }
  .bar-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* Training is outlined, work is filled: the shape says it, the colour stays the same. */
  .bar.training {
    border: 1.5px solid #5c4714;
    background: transparent;
    color: var(--color-muted);
  }
  .bar:is(:hover, .current) {
    background: var(--color-accent);
    color: var(--color-on-accent);
  }
  .bar:focus-visible {
    outline-offset: 1px;
  }
  .armed:not(.entered) .bar {
    transform: scaleX(0);
  }
  .entered .bar {
    animation: grow 700ms var(--ease-arrive) backwards;
  }
  @keyframes grow {
    from {
      transform: scaleX(0);
    }
  }
  .playhead {
    position: absolute;
    top: -0.45rem;
    bottom: -0.35rem;
    width: 2px;
    background: var(--color-ink);
    pointer-events: none;
  }
  .playhead::before {
    content: "";
    position: absolute;
    top: -3px;
    left: 50%;
    width: 9px;
    height: 9px;
    translate: -50% 0;
    rotate: 45deg;
    background: var(--color-ink);
  }
  @media (prefers-reduced-motion: reduce) {
    .armed:not(.entered) .bar {
      transform: none;
    }
  }
  @media (max-width: 767px) {
    .map {
      padding-inline: 0.75rem;
    }
    .bar-name {
      display: none;
    }
    .bar {
      justify-content: center;
      padding: 0;
    }
    .bar img {
      width: 1.2rem;
      height: 1.2rem;
    }
    .major .year {
      font-size: 0.7rem;
    }
    .tick:nth-child(4n + 3) .year {
      display: none;
    }
  }
</style>
