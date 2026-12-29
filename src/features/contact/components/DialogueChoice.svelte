<script lang="ts">
  import { FileText, RotateCcw } from "@lucide/svelte";
  import { PixelCursor } from "@/components/ui";
  import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";
  import { SOCIALS } from "@/config/socials";

  const GREETING = "You made it to the end of the map! What's next?";
  const CHOICES = [
    {
      label: "Say hi on LinkedIn",
      line: "Good pick. I don't bite, and I do reply.",
      href: SOCIALS.linkedin,
      icon: LinkedinIcon,
    },
    {
      label: "Take the resume",
      line: "Same story, fewer pixels.",
      href: "/files/resume.pdf",
      icon: FileText,
    },
    {
      label: "Loot my GitHub",
      line: "Help yourself, it's open source.",
      href: SOCIALS.github,
      icon: GithubIcon,
    },
    {
      label: "Play again",
      line: "New game plus? You keep all your loot.",
      href: "#top",
      icon: RotateCcw,
    },
  ];

  let active: number | undefined = $state();
  let options: HTMLElement[] = $state([]);

  let line = $derived(active === undefined ? GREETING : CHOICES[active].line);
</script>

<!-- The last talk of the game: Jordan answers the choice you point at. -->
<div class="box">
  <img
    class="portrait"
    src="/images/jordan-wttj.webp"
    alt="Jordan"
    width="160"
    height="160"
    loading="lazy"
    decoding="async"
  />
  <div class="talk">
    <span class="font-display text-lg text-accent">Jordan</span>
    <p class="speech">
      <span class="sr-only">{line}</span>
      {#key line}
        <span aria-hidden="true">
          {#each line.split(" ") as word, i (i)}
            <span class="word" style:--i={i}>{word}</span>{" "}
          {/each}
        </span>
      {/key}
    </p>
  </div>
  <div
    class="choices"
    role="group"
    aria-label="Ways to reach Jordan"
    onpointerleave={() => (active = undefined)}
  >
    <PixelCursor target={options[active ?? 0]} />
    {#each CHOICES as choice, i (choice.label)}
      <a
        bind:this={options[i]}
        href={choice.href}
        target={choice.href.startsWith("#") ? undefined : "_blank"}
        rel="noopener noreferrer"
        data-strike
        class="choice"
        class:main={i === 0}
        onpointerenter={() => (active = i)}
        onfocus={() => (active = i)}
        onblur={() => (active = undefined)}
      >
        <choice.icon size={18} />
        {choice.label}
      </a>
    {/each}
  </div>
</div>

<style>
  .box {
    display: grid;
    grid-template-columns: 10rem minmax(0, 1fr);
    gap: 1.25rem 1.5rem;
    width: min(46rem, 100%);
    padding: 1.5rem;
    border-radius: var(--radius-card);
    border: 2px solid var(--color-line);
    background: var(--color-surface);
    text-align: left;
    box-shadow:
      0 0 0 4px var(--color-page),
      0 0 0 5px var(--color-line),
      0 40px 80px -40px rgb(0 0 0 / 0.9);
  }
  .portrait {
    width: 10rem;
    height: 10rem;
    border-radius: 12px;
    object-fit: cover;
    object-position: 50% 12%;
    background: radial-gradient(circle at 50% 40%, #f5b04c, #d9772a);
  }
  .talk {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.35rem;
  }
  /* Two lines kept free, so a longer answer never moves the choices. */
  .speech {
    min-height: 2.8em;
    margin: 0;
    font-size: 1.35rem;
    line-height: 1.4;
    color: var(--color-ink);
  }
  .word {
    display: inline-block;
    animation: say 160ms var(--ease-soft) backwards;
    animation-delay: calc(var(--i) * 28ms);
  }
  @keyframes say {
    from {
      opacity: 0;
      transform: translateY(5px);
    }
  }
  .choices {
    position: relative;
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  .choice {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-height: 3.25rem;
    padding: 0 1.1rem;
    border-radius: 10px;
    background: var(--color-raised);
    color: var(--color-ink);
    font-weight: 700;
    transition:
      color var(--t-control),
      translate var(--t-surface) var(--ease-spring),
      scale var(--t-press);
  }
  .choice.main {
    background: var(--color-accent);
    color: var(--color-on-accent);
  }
  .choice:not(.main):hover {
    color: var(--color-accent);
  }
  .choice:active {
    scale: 0.97;
  }
  .choice :global(svg) {
    transition: scale var(--t-surface) var(--ease-spring);
  }
  .choice:hover :global(svg) {
    scale: 1.25;
  }
  @media (max-width: 639px) {
    .box {
      grid-template-columns: 5rem minmax(0, 1fr);
      gap: 1rem;
      padding: 1rem;
    }
    .portrait {
      width: 5rem;
      height: 5rem;
    }
    .speech {
      min-height: 4.2em;
      font-size: 1.05rem;
    }
    .choices {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
