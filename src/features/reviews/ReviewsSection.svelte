<script lang="ts">
  import { onMount } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import { Section } from "@/components/layout";
  import { Stars } from "@/components/ui";
  import { onceVisible } from "@/utils";
  import { reviewsData } from "./data";
  import { REACTIONS } from "./reactions";

  let isArmed = $state(false);
  let entered: boolean[] = $state(reviewsData.map(() => false));
  let figures: HTMLElement[] = $state([]);

  /** Plays a character's reaction, unless it is already in the middle of one. */
  const react = (index: number) => {
    const figure = figures[index];
    if (prefersReducedMotion.current || !figure) return;
    if (figure.getAnimations().length > 0) return;
    const { keyframes, durationInMs } = REACTIONS[reviewsData[index].character];
    figure.animate(keyframes, {
      duration: durationInMs,
      easing: "ease-in-out",
    });
  };

  onMount(() => {
    isArmed = true;
  });
</script>

<Section
  id="reviews"
  eyebrow="Player reviews"
  icon="star"
  title="Reviews"
  intro="Unfiltered feedback from people who definitely exist."
>
  <ul class="cast" class:armed={isArmed}>
    {#each reviewsData as review, i (review.id)}
      <li
        class="line"
        class:entered={entered[i]}
        style:--side={i % 2}
        onpointerenter={() => react(i)}
        {@attach onceVisible(() => (entered[i] = true))}
      >
        <button
          type="button"
          class="actor"
          aria-label="Poke {review.name}"
          onclick={() => react(i)}
        >
          <img
            bind:this={figures[i]}
            src="/images/reviewers/{review.character}.webp"
            alt=""
            width="170"
            height="290"
            loading="lazy"
            decoding="async"
          />
        </button>
        <figure class="speech">
          <figcaption class="speaker">
            <span class="font-display text-lg text-accent">{review.name}</span>
            <Stars rating={review.rating} isLit={entered[i]} size={16} />
          </figcaption>
          <blockquote class="m-0 text-ink">“{review.comment}”</blockquote>
        </figure>
      </li>
    {/each}
  </ul>
</Section>

<style>
  .cast {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem 2.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .line {
    display: flex;
    align-items: flex-end;
    gap: 1.25rem;
  }
  /* The character stands on a patch of light, outside the box it speaks in. */
  .actor {
    position: relative;
    flex: none;
    width: 6rem;
    border-radius: 12px;
  }
  .actor::before {
    content: "";
    position: absolute;
    right: 6%;
    bottom: -2px;
    left: 6%;
    height: 22px;
    border-radius: 50%;
    background: #33280f;
    transition: background-color var(--t-surface);
  }
  .line:hover .actor::before {
    background: #6b5216;
  }
  .actor img {
    position: relative;
    display: block;
    width: 100%;
    height: auto;
    transform-origin: 50% 96%;
  }
  .speech {
    position: relative;
    flex: 1;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.5rem;
    min-width: 0;
    margin: 0;
    padding: 1.1rem 1.25rem;
    border-radius: 12px;
    border: 2px solid var(--color-line);
    background: var(--color-surface);
    line-height: 1.45;
    transition: border-color var(--t-control);
  }
  .line:hover .speech {
    border-color: var(--color-accent);
  }
  /* The box's tail points at whoever is speaking. */
  .speech::before {
    content: "";
    position: absolute;
    bottom: 2.4rem;
    left: -9px;
    width: 14px;
    height: 14px;
    rotate: 45deg;
    border: solid var(--color-line);
    border-width: 0 0 2px 2px;
    background: var(--color-surface);
    transition: border-color var(--t-control);
  }
  .line:hover .speech::before {
    border-color: var(--color-accent);
  }
  .speaker {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.15rem 1rem;
  }
  /* The character hops in first, then its box opens from the tail. */
  .armed .line:not(.entered) > * {
    opacity: 0;
  }
  .entered .actor {
    animation: hop-in 520ms var(--ease-spring) backwards;
    animation-delay: calc(var(--side) * 110ms);
  }
  .entered .speech {
    transform-origin: 0 80%;
    animation: open 320ms var(--ease-soft) backwards;
    animation-delay: calc(var(--side) * 110ms + 200ms);
  }
  @keyframes hop-in {
    from {
      opacity: 0;
      transform: translateY(34px) scale(0.8);
    }
  }
  @keyframes open {
    from {
      opacity: 0;
      transform: scale(0.85);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .armed .line:not(.entered) > * {
      opacity: 1;
    }
  }
  @media (max-width: 767px) {
    .cast {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.5rem;
    }
    .line {
      gap: 1rem;
    }
    .actor {
      width: 4.5rem;
    }
    .speech {
      padding: 0.9rem 1rem;
    }
  }
</style>
