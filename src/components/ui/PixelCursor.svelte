<script lang="ts">
  import { prefersReducedMotion, Spring } from "svelte/motion";

  type Props = {
    /** The element to frame. Its positioned ancestor must be the one holding this cursor. */
    target: HTMLElement | undefined;
    /** Change it when the target moves without resizing its container, after a sort for example. */
    revision?: unknown;
  };

  let { target, revision }: Props = $props();
  let hasLanded = false;

  const box = new Spring(
    { x: 0, y: 0, width: 0, height: 0 },
    { stiffness: 0.24, damping: 0.68 },
  );

  // Layout offsets, so a reveal or a sort animation running on the target doesn't skew the frame.
  const frame = (element: HTMLElement, isInstant: boolean) => {
    box.set(
      {
        x: element.offsetLeft,
        y: element.offsetTop,
        width: element.offsetWidth,
        height: element.offsetHeight,
      },
      { instant: isInstant || prefersReducedMotion.current },
    );
  };

  $effect(() => {
    revision;
    if (!target) return;
    frame(target, !hasLanded);
    hasLanded = true;
  });

  $effect(() => {
    if (!target?.offsetParent) return;
    const element = target;
    const observer = new ResizeObserver(() => frame(element, true));
    observer.observe(target.offsetParent);
    return () => observer.disconnect();
  });
</script>

<!-- Four corner brackets that glide from one item to the next, like a console menu's cursor. -->
<span
  class="cursor"
  class:off={!target}
  style:transform="translate({box.current.x}px, {box.current.y}px)"
  style:width="{box.current.width}px"
  style:height="{box.current.height}px"
  aria-hidden="true"
></span>

<style>
  .cursor {
    --arm: 12px;
    --bar: 3px;
    --ink: linear-gradient(var(--color-accent) 0 0);
    position: absolute;
    top: 0;
    left: 0;
    z-index: 5;
    pointer-events: none;
  }
  .cursor.off {
    opacity: 0;
  }
  .cursor::before {
    content: "";
    position: absolute;
    inset: -5px;
    background:
      var(--ink) 0 0 / var(--arm) var(--bar),
      var(--ink) 0 0 / var(--bar) var(--arm),
      var(--ink) 100% 0 / var(--arm) var(--bar),
      var(--ink) 100% 0 / var(--bar) var(--arm),
      var(--ink) 0 100% / var(--arm) var(--bar),
      var(--ink) 0 100% / var(--bar) var(--arm),
      var(--ink) 100% 100% / var(--arm) var(--bar),
      var(--ink) 100% 100% / var(--bar) var(--arm);
    background-repeat: no-repeat;
  }
</style>
