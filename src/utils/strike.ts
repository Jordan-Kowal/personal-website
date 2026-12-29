import type { Attachment } from "svelte/attachments";
import { prefersReducedMotion } from "svelte/motion";

const PIXEL_COUNT = 8;
const PIXEL_SIZE_IN_PX = 5;
const REACH_IN_PX = 34;
const DURATION_IN_MS = 380;

/** Throws a ring of square pixels out of a point on screen, then removes them. */
const burst = (x: number, y: number) => {
  for (let i = 0; i < PIXEL_COUNT; i++) {
    const pixel = document.createElement("span");
    const angle = (i / PIXEL_COUNT) * Math.PI * 2 + 0.3;
    const reach = REACH_IN_PX * (i % 2 === 0 ? 1 : 0.65);
    pixel.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${PIXEL_SIZE_IN_PX}px;height:${PIXEL_SIZE_IN_PX}px;background:${i % 2 === 0 ? "var(--color-accent)" : "var(--color-ink)"};pointer-events:none;z-index:200;`;
    document.body.append(pixel);
    pixel.animate(
      [
        { transform: "translate(-50%, -50%) scale(1)" },
        {
          transform: `translate(calc(-50% + ${Math.cos(angle) * reach}px), calc(-50% + ${Math.sin(angle) * reach}px)) scale(0)`,
        },
      ],
      { duration: DURATION_IN_MS, easing: "cubic-bezier(0.19, 1, 0.22, 1)" },
    ).onfinish = () => pixel.remove();
  }
};

/** Every press on a `[data-strike]` control inside the element answers with pixels, keyboard included. */
export const strike: Attachment<HTMLElement> = (container) => {
  const handleClick = (event: MouseEvent) => {
    if (prefersReducedMotion.current || !(event.target instanceof Element))
      return;
    const control = event.target.closest("[data-strike]");
    if (!control) return;
    // A keyboard press reports no pointer position: the pixels leave from the control's centre.
    const isKeyboard = event.detail === 0;
    const box = control.getBoundingClientRect();
    burst(
      isKeyboard ? box.left + box.width / 2 : event.clientX,
      isKeyboard ? box.top + box.height / 2 : event.clientY,
    );
  };
  container.addEventListener("click", handleClick);
  return () => container.removeEventListener("click", handleClick);
};
