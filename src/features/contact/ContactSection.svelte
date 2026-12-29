<script lang="ts">
  import { PixelIcon } from "@/components/ui";
  import DialogueChoice from "./components/DialogueChoice.svelte";
</script>

<section
  id="contact"
  class="contact relative flex min-h-[calc(100svh-4rem)] scroll-mt-24 flex-col items-center justify-center gap-10 px-5 pt-24 pb-14 text-center"
>
  <div class="reveal flex flex-col items-center gap-3">
    <span
      class="flex items-center gap-2 font-display text-sm tracking-[0.2em] text-accent uppercase"
    >
      <PixelIcon name="coin" />
      Continue?
    </span>
    <h2 class="m-0 font-display text-4xl font-semibold text-ink md:text-5xl">
      Let's talk
    </h2>
    <p class="m-0 max-w-md text-balance text-muted">Don't be a stranger.</p>
  </div>

  <div class="reveal flex w-full justify-center">
    <DialogueChoice />
  </div>
</section>

<style>
  .contact {
    background: radial-gradient(
      ellipse 50% 45% at 50% 62%,
      rgb(255 170 70 / 0.14),
      transparent 70%
    );
  }
</style>
