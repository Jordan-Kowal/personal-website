<script lang="ts">
  import { Clapperboard, FileText, Gamepad2, ScanSearch } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { afterNavigate, replaceState } from "$app/navigation";
  import { cubicInOut } from "svelte/easing";
  import { prefersReducedMotion, Tween } from "svelte/motion";
  import { ShuffleText } from "@/components/ui";
  import { GithubIcon } from "@/components/ui/icons";
  import { SOCIALS } from "@/config/socials";
  // Type-only: the reel loads on the first click on its button.
  import type { ReelDialog as ReelDialogComponent } from "@/features/reel";
  import { hasWebGL } from "@/utils";
  import HobbiesDialog from "./components/HobbiesDialog.svelte";
  import PlayerCard from "./components/PlayerCard.svelte";
  import type { Hotspot } from "./scene/hobbies";
  import { ndcToPixels } from "./scene/islandMath";
  import { HeroView, parseOpenParam } from "./utils";
  // Type-only, so three.js stays out of the main bundle until the dynamic import below.
  import type IslandCanvasComponent from "./scene/IslandCanvas.svelte";

  let IslandCanvas: typeof IslandCanvasComponent | undefined = $state();
  let ReelDialog: typeof ReelDialogComponent | undefined = $state();
  let isReelOpen = $state(false);
  let hero: HTMLElement | undefined = $state();
  let cardSlot: HTMLElement | undefined = $state();
  // Bottom centre of the player card in the hero's normalized coordinates: the island's spot.
  const anchor = $state({ x: 0.4, y: -0.5 });
  let isHeroVisible = $state(true);
  let isPageVisible = $state(true);
  const pointer = $state({ x: 0, y: 0, isInside: false });
  let sceneBox: HTMLElement | undefined = $state();
  let isExploring = $state(false);
  // Dragging turns the island in the hobbies view, in radians.
  let turn = $state(0);
  let spots: { left: number; top: number; isInSight: boolean }[] = $state([]);

  const FOCUS_DURATION_MS = 1100;
  // How far the hobbies view has come in: the scene flies on it, the hero hides behind it.
  const focus = new Tween(0, { easing: cubicInOut });
  // The hero stays out of the way until the island is back under the card, then fades in over it.
  let isAside = $derived(isExploring || focus.current > 0);

  let isAnimated = $derived(
    isHeroVisible &&
      isPageVisible &&
      !isReelOpen &&
      !prefersReducedMotion.current,
  );

  // Listened on the window so the scene still hears the pointer over the text and the card.
  const handlePointerMove = (event: PointerEvent) => {
    if (!hero || !isHeroVisible) return;
    const rect = hero.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    pointer.isInside = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1;
  };

  const measureAnchor = () => {
    if (!hero || !cardSlot) return;
    const heroRect = hero.getBoundingClientRect();
    const cardRect = cardSlot.getBoundingClientRect();
    const centreX = cardRect.left + cardRect.width / 2 - heroRect.left;
    const bottomY = cardRect.bottom - heroRect.top;
    anchor.x = (centreX / heroRect.width) * 2 - 1;
    anchor.y = -(bottomY / heroRect.height) * 2 + 1;
  };

  const setFocus = (target: number) => {
    const duration = prefersReducedMotion.current ? 0 : FOCUS_DURATION_MS;
    focus.set(target, { duration });
  };

  const explore = () => {
    // The view takes the whole screen from the top of the page, where the hero is.
    window.scrollTo({ top: 0, behavior: "instant" });
    isExploring = true;
    turn = 0;
    setFocus(1);
  };

  const leave = () => {
    isExploring = false;
    setFocus(0);
  };

  const watchReel = () => {
    import("@/features/reel").then((module) => {
      ReelDialog = module.ReelDialog;
      isReelOpen = true;
    });
  };

  const handleHotspots = (hotspots: Hotspot[]) => {
    if (!sceneBox) return;
    const box = sceneBox.getBoundingClientRect();
    spots = hotspots.map((hotspot) => {
      const { left, top } = ndcToPixels(hotspot, box);
      return {
        left: box.left + left,
        top: box.top + top,
        isInSight: hotspot.isInSight,
      };
    });
  };

  const handleVisibilityChange = () => {
    isPageVisible = document.visibilityState === "visible";
  };

  // Dropped from the URL so a reload or a shared link lands on the page, not the view.
  // Waits for the first navigation to complete: replaceState throws until the router has started.
  afterNavigate(({ type, to, complete }) => {
    if (type !== "enter" || !to?.url.searchParams.has("open")) return;
    const url = new URL(to.url);
    url.searchParams.delete("open");
    complete.then(() => replaceState(url, {}));
  });

  onMount(() => {
    const openView = parseOpenParam(window.location.search);
    if (openView === HeroView.Trailer) watchReel();
    // three.js only loads on devices that can draw it, after the HTML is already on screen.
    if (hasWebGL()) {
      import("./scene/IslandCanvas.svelte").then((module) => {
        IslandCanvas = module.default;
        // The hobbies view flies over the island, so it waits for the scene.
        if (openView === HeroView.Hobbies) explore();
      });
    }
    const observer = new IntersectionObserver(([entry]) => {
      isHeroVisible = entry.isIntersecting;
    });
    const resizeObserver = new ResizeObserver(measureAnchor);
    if (hero) {
      observer.observe(hero);
      resizeObserver.observe(hero);
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  });
</script>

<svelte:window onpointermove={handlePointerMove} />

<header
  id="home"
  bind:this={hero}
  class="hero relative flex min-h-svh w-full items-center overflow-hidden"
  class:is-exploring={isAside}
>
  <!-- Pinned to the screen while in the hobbies view, however tall the hero is. -->
  <div
    bind:this={sceneBox}
    class={[focus.current > 0 ? "fixed z-40" : "absolute", "inset-0"]}
    aria-hidden="true"
  >
    {#if IslandCanvas}
      <div class="scene-fade-in h-full w-full">
        <IslandCanvas
          {pointer}
          {anchor}
          {isAnimated}
          focus={focus.current}
          {turn}
          onHotspots={handleHotspots}
        />
      </div>
    {/if}
  </div>

  {#if isExploring}
    <HobbiesDialog {spots} bind:turn onClose={leave} />
  {/if}
  {#if ReelDialog}
    <ReelDialog bind:open={isReelOpen} />
  {/if}

  <div
    class="pointer-events-none relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pt-28 pb-20 sm:px-8 lg:grid-cols-2"
  >
    <div
      class={[
        "pointer-events-auto flex flex-col items-center gap-5 text-center lg:items-start lg:text-left",
        "step-aside",
        isAside && "is-aside -translate-x-8",
      ]}
    >
      <span
        class="arrive font-display text-sm tracking-[0.25em] text-accent uppercase"
        style:--i={0}
      >
        Player 1 · Software Engineer
      </span>
      <h1
        class="arrive m-0 font-display text-5xl leading-none font-bold text-ink sm:text-7xl"
        style:--i={1}
      >
        <ShuffleText text="Jordan Kowal" playOnMount />
      </h1>
      <p
        class="arrive m-0 max-w-md text-lg text-balance text-muted"
        style:--i={2}
      >
        Fullstack engineer with a product mindset, leveraging AI to ship faster
        and smarter.
      </p>
      <div
        class="arrive flex flex-wrap items-center justify-center gap-3 lg:justify-start"
        style:--i={3}
      >
        <a
          href="#skills"
          data-strike
          class="flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-display text-lg text-on-accent transition-[background-color,scale] duration-150 hover:bg-accent-deep active:scale-[0.97]"
        >
          <Gamepad2 size={20} /> Press start
        </a>
        <button
          type="button"
          class="flex items-center gap-2 rounded-full border border-line px-4 py-3 font-semibold whitespace-nowrap text-ink transition-colors duration-150 hover:border-accent hover:text-accent"
          onclick={watchReel}
        >
          <Clapperboard size={18} /> Watch trailer · 20s
        </button>
        <a
          href="/files/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-2 rounded-full border border-line px-4 py-3 font-semibold whitespace-nowrap text-ink transition-colors duration-150 hover:border-accent hover:text-accent"
        >
          <FileText size={18} /> Resume
        </a>
        <a
          href={SOCIALS.github}
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-2 rounded-full border border-line px-4 py-3 font-semibold whitespace-nowrap text-ink transition-colors duration-150 hover:border-accent hover:text-accent"
        >
          <GithubIcon size={18} /> GitHub
        </a>
      </div>
    </div>

    <div
      class={[
        "step-aside flex justify-center",
        isAside && "is-aside translate-y-8",
      ]}
    >
      <!-- Measured untransformed: the arrival animation must not skew the island's spot. -->
      <!-- Out of the flow under the card: showing up must not move the card the island stands under. -->
      <div class="pointer-events-auto relative">
        <div bind:this={cardSlot}>
          <div class="arrive" style:--i={2}>
            <PlayerCard />
          </div>
        </div>
        {#if IslandCanvas}
          <!-- A marker on the island, like the ones in the hobbies view it opens. -->
          <button
            type="button"
            class="island-marker scene-fade-in absolute top-full left-1/2 mt-5 -translate-x-1/2"
            aria-label="View my hobbies"
            onclick={explore}
          >
            <span class="label" aria-hidden="true">
              <ScanSearch size={14} /> Hobbies
            </span>
          </button>
        {/if}
      </div>
    </div>
  </div>

  <a
    href="#skills"
    class:opacity-0={isAside}
    class="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 font-display text-xs tracking-[0.3em] text-muted uppercase transition-colors hover:text-accent sm:block"
  >
    Scroll to explore ↓
  </a>
</header>

<style>
  /* The low sun behind the island. It is also the whole backdrop when WebGL is off. */
  .hero {
    background:
      radial-gradient(
        ellipse 60% 55% at 72% 42%,
        rgb(255 170 70 / 0.28),
        transparent 70%
      ),
      radial-gradient(
        ellipse 90% 70% at 50% 110%,
        rgb(255 120 40 / 0.12),
        transparent 70%
      ),
      var(--color-page);
  }
  @media (max-width: 1023px) {
    .hero {
      background:
        radial-gradient(
          ellipse 90% 45% at 50% 70%,
          rgb(255 170 70 / 0.28),
          transparent 70%
        ),
        var(--color-page);
    }
  }
  /* The island dissolves into the page instead of ending on the hero's edge. */
  .hero::after {
    content: "";
    position: absolute;
    inset: auto 0 0 0;
    height: 22%;
    pointer-events: none;
    background: linear-gradient(transparent, var(--color-page));
  }
  /* The hero's own content makes way for the hobbies view. */
  :global(html:has(.hero.is-exploring) nav[aria-label="Primary"]) {
    opacity: 0;
    pointer-events: none;
  }
  .step-aside {
    transition:
      opacity var(--t-signature) var(--ease-soft),
      translate var(--t-signature) var(--ease-soft);
  }
  .step-aside.is-aside {
    opacity: 0;
  }
  .island-marker {
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 999px;
    cursor: pointer;
  }
  .island-marker::before {
    content: "";
    width: 0.6rem;
    height: 0.6rem;
    rotate: 45deg;
    background: var(--color-accent);
    box-shadow:
      0 0 0 3px color-mix(in oklab, var(--color-page) 60%, transparent),
      0 0 14px var(--color-accent);
  }
  .island-marker::after {
    content: "";
    position: absolute;
    inset: 0.35rem;
    border: 1.5px solid var(--color-accent);
    border-radius: 999px;
    animation: pulse 1.8s var(--ease-soft) infinite;
  }
  @keyframes pulse {
    from {
      opacity: 0.9;
      scale: 0.6;
    }
    to {
      opacity: 0;
      scale: 1.6;
    }
  }
  /* Shown long enough to be read on arrival, then tucked away until the marker is pointed at. */
  .island-marker .label {
    position: absolute;
    left: calc(100% + 0.25rem);
    top: 50%;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.75rem;
    border: 1px solid var(--color-accent);
    border-radius: 999px;
    background: color-mix(in oklab, var(--color-page) 80%, transparent);
    font-family: var(--font-display);
    font-size: 0.875rem;
    color: var(--color-ink);
    white-space: nowrap;
    translate: 0 -50%;
    pointer-events: none;
    animation: tuck 400ms var(--ease-soft) 4s forwards;
  }
  .island-marker:is(:hover, :focus-visible) .label {
    animation: none;
  }
  /* The global rule would tuck it at once: without the pulse, the label is what says what the marker is. */
  @media (prefers-reduced-motion: reduce) {
    .island-marker .label {
      animation: none;
    }
  }
  @keyframes tuck {
    to {
      opacity: 0;
      translate: -0.5rem -50%;
    }
  }
  .scene-fade-in {
    animation: fade 1.2s var(--ease-soft) both;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
</style>
