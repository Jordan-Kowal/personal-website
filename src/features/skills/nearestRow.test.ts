import { describe, expect, test } from "bun:test";
import { nearestRow } from "./nearestRow";

// Two big items and a column of small ones, over a row of small ones:
//   0 0 1 1 2
//   0 0 1 1 3
//   4 5 6 7 8
const cell = (column: number, row: number, span = 1) => ({
  x: column * 50,
  y: row * 50,
  width: span * 50 - 10,
  height: span * 50 - 10,
});
const boxes = [
  cell(0, 0, 2),
  cell(2, 0, 2),
  cell(4, 0),
  cell(4, 1),
  cell(0, 2),
  cell(1, 2),
  cell(2, 2),
  cell(3, 2),
  cell(4, 2),
];

describe("nearestRow", () => {
  test.each([
    { name: "a small one to the next row", index: 2, down: 3, up: 2 },
    { name: "beside the big ones", index: 3, down: 8, up: 2 },
    { name: "a big one to the row under it", index: 1, down: 6, up: 1 },
    { name: "the last row up to the big one", index: 7, down: 7, up: 1 },
    { name: "the last row up its own column", index: 8, down: 8, up: 3 },
  ])("$name", ({ index, down, up }) => {
    expect(nearestRow({ boxes, index, direction: "down" })).toBe(down);
    expect(nearestRow({ boxes, index, direction: "up" })).toBe(up);
  });
});
