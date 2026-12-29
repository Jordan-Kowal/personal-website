import type { Character } from "./types";

type Reaction = { keyframes: Keyframe[]; durationInMs: number };

const jump = (height: number) => `translateY(-${height}px)`;
// Landing: the body squashes from the feet, which the CSS sets as the origin.
const SQUASH = "scale(1.1, 0.88)";
const REST = "none";

/** What each character does when you point at it. Each plays once, in character. */
export const REACTIONS: Record<Character, Reaction> = {
  // Looks away, unimpressed, then comes back.
  cat: {
    keyframes: [
      { transform: REST },
      { transform: "scaleX(-1)", offset: 0.25 },
      { transform: "scaleX(-1)", offset: 0.75 },
      { transform: REST },
    ],
    durationInMs: 1100,
  },
  // Three jumps, each lower than the last.
  dog: {
    keyframes: [
      { transform: SQUASH },
      { transform: jump(30) },
      { transform: SQUASH },
      { transform: jump(20) },
      { transform: SQUASH },
      { transform: jump(10) },
      { transform: REST },
    ],
    durationInMs: 900,
  },
  // Leans in to pinch a cheek.
  mom: {
    keyframes: [
      { transform: REST },
      { transform: "translateX(10px) rotate(12deg)", offset: 0.35 },
      { transform: "translateX(10px) rotate(8deg)", offset: 0.6 },
      { transform: REST },
    ],
    durationInMs: 800,
  },
  // Backs off, turns round, checks you are gone.
  stranger: {
    keyframes: [
      { transform: REST },
      { transform: "translateX(-22px) scaleX(-1)", offset: 0.25 },
      { transform: "translateX(-26px) scaleX(-1)", offset: 0.75 },
      { transform: REST },
    ],
    durationInMs: 1300,
  },
  // A proud little nod, twice.
  "not-jordan": {
    keyframes: [
      { transform: REST },
      { transform: "rotate(-8deg)" },
      { transform: "rotate(8deg)" },
      { transform: "rotate(-5deg)" },
      { transform: REST },
    ],
    durationInMs: 700,
  },
  // This is fine: a tremor it would rather not discuss.
  robot: {
    keyframes: [
      { transform: REST },
      ...[-4, 4, -4, 4, -3, 3].map((x) => ({
        transform: `translateX(${x}px)`,
      })),
      { transform: REST },
    ],
    durationInMs: 480,
  },
};
