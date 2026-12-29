<script lang="ts">
  import { RotateCcw } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { Section } from "@/components/layout";
  import { RollingNumber, ShuffleText } from "@/components/ui";
  import { SOCIALS } from "@/config/socials";
  import WeekChart from "./components/WeekChart.svelte";
  import type { GitHubContributionsData } from "./types";
  import { fetchGitHubContributions } from "./utils";

  // The waiting chart's bars, in blocks out of 12: an outline of a year, not data.
  const SKELETON_BARS = Array.from({ length: 53 }, (_, i) => 2 + ((i * 7) % 5));

  type Load =
    | { status: "loading" }
    | { status: "failed" }
    | { status: "ready"; stats: GitHubContributionsData };

  let load: Load = $state.raw({ status: "loading" });
  let isTempted = $state(false);

  const fetchStats = async () => {
    load = { status: "loading" };
    try {
      load = { status: "ready", stats: await fetchGitHubContributions() };
    } catch {
      load = { status: "failed" };
    }
  };

  onMount(fetchStats);
</script>

<Section
  id="github"
  eyebrow="Stats screen"
  icon="stats"
  title="GitHub Activity"
  intro="One bar a week, one block at a time."
>
  <div class="reveal board" aria-busy={load.status === "loading"}>
    <div class="stats">
      <div class="stat">
        <span class="stat-label">Total contributions</span>
        {#if load.status === "ready"}
          <RollingNumber
            value={load.stats.totalContributions}
            class="stat-value"
          />
        {:else}
          <span class="stat-value waiting">0000</span>
        {/if}
        <span class="stat-hint">in the last year</span>
      </div>
      <div class="stat">
        <span class="stat-label">Current streak</span>
        {#if load.status === "ready"}
          <RollingNumber value={load.stats.currentStreak} class="stat-value" />
          <span class="stat-hint">
            consecutive day(s), best {load.stats.longestStreak}
          </span>
        {:else}
          <span class="stat-value waiting">00</span>
          <span class="stat-hint">consecutive day(s)</span>
        {/if}
      </div>
      <!-- svelte-ignore a11y_no_static_element_interactions: a joke that reacts, nothing to operate. -->
      <div
        class="stat"
        onpointerenter={() => (isTempted = true)}
        onpointerleave={() => (isTempted = false)}
      >
        <span class="stat-label">Days since last incident</span>
        <span class="stat-value">
          <ShuffleText text="??" activeText="0" isActive={isTempted} />
        </span>
        <span class="stat-hint">it's gonna be fine...</span>
      </div>
    </div>

    {#if load.status === "ready"}
      <WeekChart contributions={load.stats.contributions} />
    {:else}
      <div class="pending">
        <div class="skeleton" aria-hidden="true">
          {#each SKELETON_BARS as blocks, i (i)}
            <span style:height="{(blocks / 12) * 100}%"></span>
          {/each}
        </div>
        {#if load.status === "failed"}
          <div class="failed" role="alert">
            <p class="m-0 font-display text-xl text-ink">
              Couldn't load the save file
            </p>
            <p class="m-0 text-sm text-muted">GitHub's stats didn't answer.</p>
            <div class="flex flex-wrap justify-center gap-2">
              <button type="button" class="retry" onclick={fetchStats}>
                <RotateCcw size={16} /> Try again
              </button>
              <a
                class="profile"
                href={SOCIALS.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open my GitHub
              </a>
            </div>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</Section>

<style>
  .board {
    overflow: hidden;
    border-radius: var(--radius-card);
    border: 2px solid var(--color-line);
    background: var(--color-surface);
    box-shadow: 0 40px 80px -40px rgb(0 0 0 / 0.9);
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border-bottom: 1px solid var(--color-line);
  }
  .stat {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    padding: 1.25rem 1.5rem;
  }
  .stat + .stat {
    border-left: 1px solid var(--color-line);
  }
  .stat-label,
  .stat-hint {
    font-size: 0.85rem;
    color: var(--color-muted);
  }
  .stat-label {
    font-weight: 600;
    color: var(--color-ink);
  }
  .stat :global(.stat-value) {
    font-family: var(--font-display);
    font-size: 2.6rem;
    line-height: 1;
    color: var(--color-accent);
  }
  .stat .waiting {
    align-self: flex-start;
    border-radius: 6px;
    background: var(--color-raised);
    color: transparent;
  }
  .pending {
    position: relative;
    min-height: 21rem;
    padding: 1.5rem;
  }
  .skeleton {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    height: 18rem;
  }
  .skeleton span {
    flex: 1;
    background: var(--color-raised);
  }
  .failed {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    background: color-mix(in oklab, var(--color-surface) 80%, transparent);
    text-align: center;
  }
  .retry,
  .profile {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 2.75rem;
    padding: 0 1.1rem;
    border-radius: 999px;
    border: 1px solid var(--color-line);
    font-weight: 700;
    color: var(--color-ink);
    transition:
      border-color var(--t-control),
      color var(--t-control),
      scale var(--t-press);
  }
  .retry {
    border-color: var(--color-accent);
    background: var(--color-accent);
    color: var(--color-on-accent);
  }
  .retry:active {
    scale: 0.96;
  }
  .profile:hover {
    border-color: var(--color-accent);
    color: var(--color-accent);
  }
  @media (max-width: 639px) {
    .stat {
      padding: 0.9rem 0.75rem;
    }
    .stat-label,
    .stat-hint {
      font-size: 0.75rem;
      line-height: 1.25;
    }
    .stat-label {
      min-height: 2.5em;
    }
    .stat :global(.stat-value) {
      font-size: 1.8rem;
    }
  }
</style>
