<script lang="ts">
  import dayjs from "dayjs";
  import { prefersReducedMotion, Spring } from "svelte/motion";
  import { PixelIcon } from "@/components/ui";
  import { onceVisible, stepIndex } from "@/utils";
  import type { GitHubContribution } from "../types";
  import { blockCount, monthStarts, toWeeks, toWeekTotals } from "../utils";

  let { contributions }: { contributions: GitHubContribution[] } = $props();

  const MAX_BLOCKS = 12;
  const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  // Columns either side of the pointed week that light up with it.
  const HALO_WEEKS = 3;

  let weeks = $derived(toWeekTotals(contributions));
  let months = $derived(monthStarts(toWeeks(contributions)));
  let highest = $derived(Math.max(...weeks.map((week) => week.total)));
  let bestIndex = $derived(weeks.findIndex((week) => week.total === highest));
  let busiestCount = $derived(
    Math.max(1, ...contributions.map((day) => day.count)),
  );
  // Opens on the best week.
  let picked: number | undefined = $state();
  let index = $derived(picked ?? bestIndex);
  let week = $derived(weeks[index]);
  let hasEntered = $state(false);
  let plot: HTMLElement | undefined = $state();

  const reader = new Spring(0, { stiffness: 0.3, damping: 0.75 });

  $effect(() => {
    reader.set(index, { instant: prefersReducedMotion.current });
  });

  const formatDay = (date: string) => dayjs(date).format("MMM D");

  const readAt = (event: PointerEvent) => {
    if (!plot) return;
    const box = plot.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    picked = Math.min(
      weeks.length - 1,
      Math.max(0, Math.floor(share * weeks.length)),
    );
  };

  const handleKeydown = (event: KeyboardEvent) => {
    const isVertical = event.key === "ArrowUp" || event.key === "ArrowDown";
    const next = stepIndex({ index, count: weeks.length, key: event.key });
    if (isVertical || next === index) return;
    event.preventDefault();
    picked = next;
  };
</script>

<div class="chart">
  <div class="year">
    <div
      bind:this={plot}
      class="plot"
      class:entered={hasEntered}
      style:--weeks={weeks.length}
      role="slider"
      tabindex="0"
      aria-label="Contributions per week over the last year"
      aria-valuemin={1}
      aria-valuemax={weeks.length}
      aria-valuenow={index + 1}
      aria-valuetext="{formatDay(week.start)} to {formatDay(
        week.end,
      )}: {week.total} contribution(s)"
      onpointermove={readAt}
      onpointerdown={readAt}
      onkeydown={handleKeydown}
      {@attach onceVisible(() => (hasEntered = true))}
    >
      <span
        class="best"
        style:left="{((bestIndex + 0.5) / weeks.length) * 100}%"
        class:from-right={bestIndex > weeks.length * 0.8}
        class:from-left={bestIndex < weeks.length * 0.2}
      >
        <PixelIcon name="star" size={12} /> Best week, {highest}
      </span>
      <span
        class="reader"
        style:left="{(reader.current / weeks.length) * 100}%"
        aria-hidden="true"
      ></span>
      {#each weeks as { start, total }, i (start)}
        <span
          class="bar"
          style:--i={i}
          style:--blocks={blockCount(total, highest, MAX_BLOCKS)}
          style:--near={Math.max(0, 1 - Math.abs(i - index) / HALO_WEEKS)}
        ></span>
      {/each}
    </div>
    <div class="months" aria-hidden="true">
      {#each months as month, i (month.column)}
        <span
          class:alternate={i % 2 === 1}
          style:left="{(month.column / weeks.length) * 100}%"
        >
          {month.label}
        </span>
      {/each}
    </div>
  </div>

  <div class="week">
    <p class="m-0 text-sm text-muted">
      {formatDay(week.start)} to {formatDay(week.end)}
    </p>
    <p class="total">
      <strong>{week.total}</strong> contribution(s)
    </p>
    <div class="days">
      {#each DAY_LABELS as label, i (label)}
        {@const count = week.days[i]?.count}
        <span class="day">
          <span class="day-count">{count ?? ""}</span>
          <span class="day-track">
            <span
              class="day-bar"
              style:transform="scaleY({(count ?? 0) / busiestCount})"
            ></span>
          </span>
          <span class="day-label">{label}</span>
        </span>
      {/each}
    </div>
  </div>
</div>

<style>
  .chart {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 17rem;
  }
  .year {
    padding: 1.5rem 1.5rem 1rem;
  }
  .plot {
    --block: 17px;
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--weeks), minmax(0, 1fr));
    align-items: end;
    height: calc(var(--block) * 12 + 2.25rem);
    border-bottom: 1px solid var(--color-line);
    border-radius: 4px;
    cursor: crosshair;
    touch-action: pan-y;
  }
  .plot:focus-visible {
    outline-offset: 8px;
  }
  /* Each week is a pile of blocks: the mask cuts the bar at every block. */
  .bar {
    position: relative;
    height: calc(var(--blocks) * var(--block));
    margin-right: 2px;
    background: color-mix(
      in oklab,
      var(--color-accent) calc(var(--near) * 100%),
      #8a6a1f
    );
    mask: repeating-linear-gradient(
      to top,
      #000 0 calc(var(--block) - 2px),
      transparent calc(var(--block) - 2px) var(--block)
    );
    pointer-events: none;
    transition: background-color var(--t-control);
  }
  .plot.entered .bar {
    animation: pile-up 620ms steps(12, end) backwards;
    animation-delay: calc(var(--i) * 8ms);
  }
  @keyframes pile-up {
    from {
      height: 0;
    }
  }
  /* The band behind the week being read. */
  .reader {
    position: absolute;
    top: 0;
    bottom: 0;
    width: calc(100% / var(--weeks) - 2px);
    border-radius: 3px 3px 0 0;
    background: rgb(255 200 61 / 0.13);
    pointer-events: none;
  }
  .best {
    position: absolute;
    top: 0;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    translate: -50% 0;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--color-accent);
    white-space: nowrap;
    pointer-events: none;
  }
  .best.from-right {
    translate: calc(-100% + 6px) 0;
  }
  .best.from-left {
    translate: -6px 0;
  }
  .months {
    position: relative;
    height: 1.6rem;
    font-size: 0.75rem;
    color: var(--color-muted);
  }
  .months > span {
    position: absolute;
    top: 0.45rem;
  }
  .week {
    display: flex;
    flex-direction: column;
    padding: 1.5rem;
    border-left: 1px solid var(--color-line);
    background: var(--color-raised);
  }
  .total {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    margin: 0.25rem 0 1rem;
    font-size: 0.9rem;
    color: var(--color-ink);
  }
  .total strong {
    font-size: 2.4rem;
    font-weight: 800;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--color-accent);
  }
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    flex: 1;
    gap: 0.35rem;
  }
  .day {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.75rem;
  }
  .day-count {
    height: 1.1em;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--color-ink);
  }
  .day-track {
    flex: 1;
    width: 100%;
    min-height: 5rem;
    overflow: hidden;
    border-radius: 5px;
    background: #17120e;
  }
  .day-bar {
    display: block;
    height: 100%;
    background: var(--color-accent);
    transform-origin: bottom;
    transition: transform var(--t-surface) var(--ease-soft);
  }
  .day-label {
    font-size: 0.7rem;
    color: var(--color-muted);
  }
  @media (max-width: 899px) {
    .chart {
      grid-template-columns: minmax(0, 1fr);
    }
    .week {
      border-top: 1px solid var(--color-line);
      border-left: 0;
    }
  }
  @media (max-width: 639px) {
    .year {
      padding: 1rem 0.9rem 0.6rem;
    }
    .plot {
      --block: 13px;
    }
    .bar {
      margin-right: 1px;
    }
    .months .alternate {
      display: none;
    }
    .week {
      padding: 1rem 0.9rem;
    }
  }
</style>
